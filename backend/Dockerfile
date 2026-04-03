# Etapa 1: Construcción (Compilar el código)
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

# Etapa 2: Ejecución (Arrancar la app)
FROM eclipse-temurin:21-jdk-alpine
WORKDIR /app
# OJO: Aquí copiamos el .jar generado. El asterisco *.jar busca cualquier nombre
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080


ENV JAVA_TOOL_OPTIONS="-Xmx256m -XX:MaxMetaspaceSize=128m -Xss512k"

ENTRYPOINT ["java","-jar","app.jar"]