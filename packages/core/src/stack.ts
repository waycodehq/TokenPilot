import type { ScannedFile } from "./types"
import { readPackageJson } from "./scanFiles"

export function detectStack(root: string, files: ScannedFile[]): string[] {
  const stack = new Set<string>()
  const paths = new Set(files.map((file) => file.path))
  const packageJsons = files.filter((file) => file.path.endsWith("package.json")).map((file) => readPackageJson(root, file.path)).filter((pkg): pkg is Record<string, any> => Boolean(pkg))

  for (const packageJson of packageJsons) {
    const dependencies = { ...(packageJson.dependencies ?? {}), ...(packageJson.devDependencies ?? {}) }
    if (dependencies.next) stack.add("Next.js")
    if (dependencies.react) stack.add("React")
    if (dependencies.hono) stack.add("Hono")
    if (dependencies.express) stack.add("Express")
    if (dependencies.commander) stack.add("Commander CLI")
    if (dependencies["@modelcontextprotocol/sdk"]) stack.add("MCP SDK")
    if (dependencies.prisma || dependencies["@prisma/client"]) stack.add("Prisma")
    if (dependencies["drizzle-orm"]) stack.add("Drizzle")
    if (dependencies.zod) stack.add("Zod")
    if (dependencies.pino) stack.add("Pino")
    if (dependencies.typescript) stack.add("TypeScript")
  }

  if (paths.has("pnpm-workspace.yaml")) stack.add("pnpm workspace")
  if (paths.has("docker-compose.yml") || paths.has("Dockerfile")) stack.add("Docker")
  if ([...paths].some((path) => path.endsWith(".ts") || path.endsWith(".tsx"))) stack.add("TypeScript")
  if ([...paths].some((path) => path.startsWith("app/") || path.includes("/app/"))) stack.add("Next.js App Router")
  if (paths.has("prisma/schema.prisma")) stack.add("Prisma")
  return [...stack]
}
