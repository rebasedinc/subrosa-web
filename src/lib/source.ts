import { docs, docsZh } from "collections/server";
import { loader } from "fumadocs-core/source";

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
});

export const chineseSource = loader({
  baseUrl: "/zh/docs",
  source: docsZh.toFumadocsSource(),
});
