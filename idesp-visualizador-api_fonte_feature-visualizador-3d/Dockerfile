FROM eclipse-temurin:17-alpine

ARG KEYCLOAK_AUTH_SERVER_URL
ARG SEC_ISSUER_URI
ARG KEYCLOAK_REALM
ARG KEYCLOAK_RESOURCE
ARG KEYCLOAK_CREDENTIALS_SECRET

ENV KEYCLOAK_AUTH_SERVER_URL=${KEYCLOAK_AUTH_SERVER_URL}
ENV SEC_ISSUER_URI=${SEC_ISSUER_URI}
ENV KEYCLOAK_REALM=${KEYCLOAK_REALM}
ENV KEYCLOAK_RESOURCE=${KEYCLOAK_RESOURCE}
ENV KEYCLOAK_CREDENTIALS_SECRET=${KEYCLOAK_CREDENTIALS_SECRET}

RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring
ARG JAR_FILE=target/*.jar
COPY ${JAR_FILE} /app/app.jar

USER root
RUN mkdir -p /logs
RUN chown spring /logs

EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
ENV TIME_ZONE America/Sao_Paulo
RUN apk add --no-cache freetype fontconfig ttf-dejavu libxext libxrender libxt libstdc++ tzdata
RUN echo "${TIME_ZONE}" > /etc/timezone
RUN ln -sf /usr/share/zoneinfo/${TIME_ZONE} /etc/localtime
