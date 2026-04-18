package service;

import dto.AttributeStatsDto;
import dto.FeedbackStatsDto;
import dto.FeedbackSubmitDto;
import entity.Feedback;
import entity.FeedbackAttributeRating;
import entity.Product;
import entity.User;
import event.FeedbackSubmittedEvent;
import exception.ValidationException;
import observer.AttributeStatsCache;
import repository.FeedbackAttributeRatingRepository;
import repository.FeedbackRepository;
import repository.ProductRepository;
import repository.UserRepository;
import validation.AttributeCountHandler;
import validation.DuplicateSubmitHandler;
import validation.FeedbackValidationHandler;
import validation.RatingRangeHandler;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class FeedbackService {

    @Autowired private FeedbackRepository repository;
    @Autowired private FeedbackAttributeRatingRepository attributeRatingRepo;
    @Autowired private ProductRepository productRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private ApplicationEventPublisher eventPublisher;
    @Autowired private AttributeStatsCache statsCache;

    // Chain of Responsibility handlers
    @Autowired private RatingRangeHandler ratingRangeHandler;
    @Autowired private AttributeCountHandler attributeCountHandler;
    @Autowired private DuplicateSubmitHandler duplicateSubmitHandler;

    /**
     * Submit feedback đơn giản (backward compat với FeedbackController cũ).
     */
    public Feedback save(Feedback feedback) {
        Feedback saved = repository.save(feedback);
        eventPublisher.publishEvent(new FeedbackSubmittedEvent(this, saved, Map.of()));
        return saved;
    }

    /**
     * Submit feedback đa chiều — đi qua Chain of Responsibility.
     */
    @Transactional
    public Feedback submitWithAttributes(FeedbackSubmitDto dto) {
        // 1. Validate qua chain
        FeedbackValidationHandler chain = buildValidationChain();
        chain.validate(dto);

        // 2. Resolve Product entity từ productId
        Product product = productRepository.findById(dto.getProductId())
            .orElseThrow(() -> new ValidationException("Sản phẩm không tồn tại: " + dto.getProductId()));

        // 3. Resolve User entity từ username (nullable — cho phép ẩn danh)
        User user = null;
        if (dto.getUsername() != null && !dto.getUsername().isBlank()) {
            user = userRepository.findByUsername(dto.getUsername()).orElse(null);
        }

        // 4. Lưu feedback chính
        Feedback feedback = new Feedback();
        feedback.setProduct(product);
        feedback.setUser(user);
        feedback.setOverallRating(dto.getRating());
        feedback.setComment(dto.getComment());
        Feedback saved = repository.save(feedback);

        // 5. Lưu attribute ratings
        if (dto.getAttributeRatings() != null && !dto.getAttributeRatings().isEmpty()) {
            List<FeedbackAttributeRating> attrRatings = dto.getAttributeRatings().entrySet().stream()
                .map(e -> {
                    FeedbackAttributeRating far = new FeedbackAttributeRating();
                    far.setFeedback(saved);
                    far.setAttributeName(e.getKey());
                    far.setRating(e.getValue());
                    return far;
                })
                .collect(Collectors.toList());
            attributeRatingRepo.saveAll(attrRatings);
        }

        // 6. Invalidate cache và publish event → Observer cập nhật cache
        statsCache.invalidate(dto.getProductId());
        eventPublisher.publishEvent(
            new FeedbackSubmittedEvent(this, saved, dto.getAttributeRatings() != null ? dto.getAttributeRatings() : Map.of())
        );

        return saved;
    }

    public List<Feedback> getByProductId(Long productId) {
        return repository.findByProduct_Id(productId);
    }

    public FeedbackStatsDto getStats(Long productId) {
        List<Feedback> feedbacks = repository.findByProduct_Id(productId);
        double avg = feedbacks.stream()
                .mapToInt(Feedback::getOverallRating)
                .average()
                .orElse(0.0);

        Map<Integer, Long> distribution = feedbacks.stream()
                .collect(Collectors.groupingBy(Feedback::getOverallRating, Collectors.counting()));

        for (int i = 1; i <= 5; i++) {
            distribution.putIfAbsent(i, 0L);
        }

        return new FeedbackStatsDto(productId, avg, (long) feedbacks.size(), distribution);
    }

    /**
     * Lấy thống kê attribute ratings cho một sản phẩm.
     * Ưu tiên từ cache (được cập nhật bởi AttributeStatsObserver).
     */
    public List<AttributeStatsDto> getAttributeStats(Long productId) {
        List<AttributeStatsDto> cached = statsCache.get(productId);
        if (!cached.isEmpty()) {
            return cached;
        }
        return computeAttributeStatsFromDb(productId);
    }

    private List<AttributeStatsDto> computeAttributeStatsFromDb(Long productId) {
        var allRatings = attributeRatingRepo.findByProductId(productId);
        Map<String, List<Integer>> grouped = allRatings.stream()
            .collect(Collectors.groupingBy(
                FeedbackAttributeRating::getAttributeName,
                Collectors.mapping(FeedbackAttributeRating::getRating, Collectors.toList())
            ));

        return grouped.entrySet().stream()
            .map(e -> {
                List<Integer> ratings = e.getValue();
                double avg = ratings.stream().mapToInt(Integer::intValue).average().orElse(0.0);
                double sum = ratings.stream().mapToInt(Integer::intValue).sum();
                double bayesian = (5 * 3.5 + sum) / (5 + ratings.size());
                return new AttributeStatsDto(
                    e.getKey(),
                    Math.round(avg * 100.0) / 100.0,
                    Math.round(bayesian * 100.0) / 100.0,
                    (long) ratings.size()
                );
            })
            .sorted(Comparator.comparing(AttributeStatsDto::getAttributeName))
            .collect(Collectors.toList());
    }

    /** Xây chain: RatingRange → AttributeCount → DuplicateSubmit */
    private FeedbackValidationHandler buildValidationChain() {
        ratingRangeHandler.setNext(attributeCountHandler)
                          .setNext(duplicateSubmitHandler);
        return ratingRangeHandler;
    }
}
