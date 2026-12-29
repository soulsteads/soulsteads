FROM docker.io/library/rust:1.100.0-trixie@sha256:223cc32ddca8f3ee90c436dbc94b6b5f052ea7f9653c5201e9612f08ad7d21b8 AS products
ARG CARGO_BUILD_JOBS=4
ENV CARGO_PROFILE_RELEASE_LTO=false CARGO_PROFILE_RELEASE_STRIP=symbols
WORKDIR /build
RUN apt-get update && apt-get install --no-install-recommends -y cmake && rm -rf /var/lib/apt/lists/*
COPY containers/sources.lock containers/build-products.sh ./
RUN --mount=type=cache,target=/usr/local/cargo/registry,sharing=locked \
    --mount=type=cache,target=/usr/local/cargo/git,sharing=locked \
    --mount=type=cache,target=/build/target,sharing=locked \
    bash ./build-products.sh

FROM docker.io/library/debian:trixie-slim@sha256:a72b4433de1cf7d6bae0c4cee74d0547f58601a643b3375f070c51600d63b6b2 AS base
LABEL org.opencontainers.image.source="https://github.com/soulsteads/soulsteads"
# Forge uses its own private PostgreSQL cluster. Do not create a distribution-managed cluster.
RUN apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends postgresql-common \
    && echo 'create_main_cluster = false' >> /etc/postgresql-common/createcluster.conf \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        ca-certificates curl docker-cli git libssl3t64 openssh-client postgresql-17 python3 python3-tomlkit python3-yaml tini \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 10001 app \
    && useradd --uid 10001 --gid 10001 --home-dir /data/home --no-create-home app \
    && install -d -m 0700 -o 10001 -g 10001 /data /data/home
COPY LICENSE NOTICE /usr/share/doc/soulsteads/
ENV HOME=/data/home LANG=C.UTF-8 PATH=/usr/lib/postgresql/17/bin:$PATH \
    WORKBOARD_DB=/data/workboard/board.sqlite3 SKILLSTORE_STORE=/data/skillstore/registry FORGE_HOME=/data/forge
WORKDIR /data
USER 10001:10001

FROM base AS runtime
COPY --from=products /out/ /
COPY --chmod=0755 containers/suite.py /usr/local/bin/soulsteads-suite
STOPSIGNAL SIGTERM
HEALTHCHECK --start-period=5m --interval=20s --timeout=10s --retries=3 CMD ["soulsteads-suite", "health"]
ENTRYPOINT ["/usr/bin/tini", "--", "/usr/local/bin/soulsteads-suite"]
CMD ["start"]
