
# Build stage
FROM maven:3.9-eclipse-temurin-25 AS build

WORKDIR /app

# Configure Maven mirror
COPY settings.xml /root/.m2/settings.xml

# Copy Maven configuration
COPY pom.xml .

# Download dependencies
RUN mvn -B -ntp -s /root/.m2/settings.xml dependency:go-offline

# Copy source
COPY src ./src

# Build application
RUN mvn -B -ntp -s /root/.m2/settings.xml clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:25-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
