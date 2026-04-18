# AnDPrj - Product Management System

## 📋 Mô tả Project
Project này minh họa việc sử dụng các Design Patterns trong Java để xây dựng hệ thống quản lý sản phẩm và AI models.

## 🏗️ Cấu trúc Project
```
AnDPrj/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   ├── product_management/         # Package quản lý sản phẩm
│   │   │   │   ├── IProduct.java
│   │   │   │   ├── BaseProduct.java
│   │   │   │   ├── ProductBuilder.java
│   │   │   │   ├── ProductDecorator.java
│   │   │   │   ├── AIAnalysisDecorator.java
│   │   │   │   └── FeedbacksDecorator.java
│   │   │   │
│   │   │   ├── model_management/           # Package quản lý AI/Models
│   │   │   │   ├── IRecognitionStrategy.java
│   │   │   │   ├── ModelAStrategy.java
│   │   │   │   ├── ModelBStrategy.java
│   │   │   │   └── ModelManager.java
│   │   │   │
│   │   │   ├── ModuleFacade.java           # Facade Pattern
│   │   │   └── Client.java                 # Main class
│   │   └── resources/                      # Resources
│   └── test/                               # Unit Tests
└── pom.xml
```

## 🎨 Design Patterns
1. **Builder Pattern** - `ProductBuilder.java`
   - Tạo Product một cách linh hoạt

2. **Decorator Pattern** - `ProductDecorator.java`, `AIAnalysisDecorator.java`, `FeedbacksDecorator.java`
   - Thêm tính năng mới cho Product động

3. **Strategy Pattern** - `IRecognitionStrategy.java`, `ModelAStrategy.java`, `ModelBStrategy.java`
   - Chuyển đổi giữa các AI models

4. **Facade Pattern** - `ModuleFacade.java`
   - Interface đơn giản cho toàn bộ hệ thống

## 🚀 Cách chạy
### Sử dụng Maven:
```bash
# Compile project
mvn compile

# Chạy ứng dụng
mvn exec:java

# Chạy tests
mvn test
```

### Sử dụng Java trực tiếp:
```bash
# Compile
javac -d bin src/main/java/**/*.java

# Run
java -cp bin Client
```

## 📦 Dependencies
- Java 11 hoặc cao hơn
- Maven 3.6+
- JUnit 5.9.2 (cho testing)

## 👨‍💻 Tác giả
AnDPrj Team
