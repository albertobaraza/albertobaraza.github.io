# Jekyll as GitHub Pages runs it: the `github-pages` gem pins Jekyll and every plugin to the versions Pages builds this
# site with (https://pages.github.com/versions/), so what `./scripts/run.sh` shows is what goes live. The repo itself is
# bind-mounted at runtime (docker-compose.yml); nothing of it is copied into the image.
FROM ruby:3.3

RUN gem install github-pages -v 233 --no-document

# The container runs as the host user (docker-compose.yml), who has no home in the image
ENV HOME=/tmp
WORKDIR /tmp

EXPOSE 4000 35729
