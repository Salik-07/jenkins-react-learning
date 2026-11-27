# Custom Jenkins controller image = official Jenkins LTS + the Docker CLI.
# Pinned to an exact version so a rebuild never silently upgrades Jenkins.
FROM jenkins/jenkins:2.580.3-lts-jdk21

# Installing packages needs root; we switch back to the unprivileged 'jenkins' user at the end.
USER root

# Docker CLI (client only, no daemon) from Docker's official apt repo.
# Jenkins uses it to talk to Docker Desktop's engine through the mounted socket,
# so pipelines can run steps inside containers (e.g. node:22-alpine) and build images.
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && install -m 0755 -d /etc/apt/keyrings \
 && curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc \
 && chmod a+r /etc/apt/keyrings/docker.asc \
 && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
    > /etc/apt/sources.list.d/docker.list \
 && apt-get update \
 && apt-get install -y --no-install-recommends docker-ce-cli docker-buildx-plugin \
 && rm -rf /var/lib/apt/lists/*

USER jenkins
