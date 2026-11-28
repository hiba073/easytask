FROM eclipse-temurin:17-jre-alpine
RUN addgroup -S -g 10001 easytask && adduser -S -u 10001 -G easytask easytask
WORKDIR /app
COPY target/easytask-1.0.0.jar app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
