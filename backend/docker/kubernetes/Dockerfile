FROM eclipse-temurin:21-jdk-alpine

MAINTAINER Andrei Diaconeasa <andrei.diaconeasa@gba.tech>

USER root

ARG http_proxy
RUN export HTTP_PROXY=${http_proxy} && export HTTPS_PROXY=${http_proxy}
RUN export http_proxy=${http_proxy} && export https_proxy=${http_proxy}

RUN echo $HTTP_PROXY

RUN sed -i 's/https/http/' /etc/apk/repositories
RUN apk add curl

RUN apk update
RUN apk upgrade

RUN apk add busybox-extras
RUN apk add -U tzdata && cp /usr/share/zoneinfo/Europe/Bucharest /etc/localtime
RUN apk --no-cache add curl
#RUN ifconfig eth0 mtu 1500

ENV APP_INSTALL_DIR /opt/app/
RUN mkdir -p ${APP_INSTALL_DIR}
WORKDIR ${APP_INSTALL_DIR}

RUN mkdir -p ${APP_INSTALL_DIR}/config
COPY config/gbaleave*.properties ${APP_INSTALL_DIR}/config

COPY target/gbaleave*.jar ${APP_INSTALL_DIR}/app.jar

EXPOSE 8080

WORKDIR ${APP_INSTALL_DIR}

ENTRYPOINT ["java", "-Dname=gbaleave", "-Djava.security.egd=file:/dev/./urandom", "-Duser.timezone=Europe/Bucharest",  "--add-opens=java.base/java.lang=ALL-UNNAMED","--add-opens=java.base/java.util=ALL-UNNAMED", "--add-opens=java.base/java.math=ALL-UNNAMED", "--add-opens=java.base/java.util.concurrent=ALL-UNNAMED", "--add-opens=java.base/java.net=ALL-UNNAMED", "--add-opens=java.base/java.text=ALL-UNNAMED", "--add-opens=java.sql/java.sql=ALL-UNNAMED", "--add-opens=java.base/java.time=ALL-UNNAMED", "--add-opens=java.base/java.lang.reflect=ALL-UNNAMED", "--add-opens=java.base/java.io=ALL-UNNAMED", "-jar",  "app.jar"]
