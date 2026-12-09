# Build stage
FROM gradle:8.10.2-jdk17 AS builder
WORKDIR /build
COPY backend/build.gradle backend/settings.gradle ./
COPY backend/gradle ./gradle
COPY backend/src ./src
RUN gradle bootJar --no-daemon -x test

# Runtime stage
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=builder /build/build/libs/*.jar app.jar
COPY database/migrations /app/database/migrations
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
