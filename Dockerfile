
# Build stage
FROM maven:3.9-eclipse-temurin-25 AS build

WORKDIR /app

# Copy Maven configuration first
COPY pom.xml .

# Download and cache dependencies
RUN mvn -B -ntp \
    -Dmaven.wagon.http.retryHandler.count=5 \
    dependency:go-offline

# Copy source code after dependencies
COPY src ./src

# Build application
RUN mvn -B -ntp \
    -Dmaven.wagon.http.retryHandler.count=5 \
    clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:25-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
