import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

const SERVICE_ROLE_ENV_MESSAGE =
  "SUPABASE_SERVICE_ROLE_KEY는 RLS를 우회하는 비밀 키라 클라이언트 번들에 들어가면 DB 전체가 열린다. src/lib/supabase/admin.ts(server-only)에서만 읽는다(NEXT_PUBLIC_ 접두사 금지). 다른 곳은 createAdminClient()를 쓴다."
const LIKES_COUNT_MESSAGE =
  "likes_count는 DB 트리거(sync_route_likes_count/sync_track_likes_count)가 좋아요 행 insert·delete 때 갱신한다. 직접 쓰면 실제 좋아요 수와 어긋난다. 좋아요 행만 다루고 likes_count는 읽기만 한다."

const likesCountSelectors = [
  {
    selector:
      "CallExpression[callee.property.name=/^(update|upsert|insert)$/] Property[key.name='likes_count']",
    message: LIKES_COUNT_MESSAGE,
  },
  {
    selector:
      "CallExpression[callee.property.name=/^(update|upsert|insert)$/] Property[key.value='likes_count']",
    message: LIKES_COUNT_MESSAGE,
  },
]
const serviceRoleEnvSelectors = [
  "MemberExpression[property.name=/SERVICE_ROLE/]",
  "MemberExpression[property.value=/SERVICE_ROLE/]",
  "ObjectPattern > Property[key.name=/SERVICE_ROLE/]",
].map((selector) => ({ selector, message: SERVICE_ROLE_ENV_MESSAGE }))

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // 레이어 규칙: 데이터는 컴포넌트 훅 → Server Action → Service → Repository. 허용 경로는 아래 블록에서 연다
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/lib/supabase/*", "**/lib/supabase/*", "@supabase/*"],
              allowTypeImports: true,
              message:
                "어드민 레이어 규칙(훅 → Server Action → Service → Repository) 위반. page·컴포넌트·훅은 Server Action만 부른다. Service Role 클라이언트(createAdminClient)는 Service(또는 Repository를 바로 부르는 Action)에서 만들어 Repository에 주입한다. 타입만 필요하면 `import type`을 쓴다.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        ...serviceRoleEnvSelectors,
        ...likesCountSelectors,
      ],
      // 쿼리 위치 규칙. shortcut: 클라이언트 변수 이름이 `supabase`일 때만 잡는다(현재 전부 이 이름)
      "no-restricted-properties": [
        "error",
        ...["from", "rpc", "storage"].map((property) => ({
          object: "supabase",
          property,
          message:
            "DB·Storage 쿼리는 src/repositories/에 함수로 만들고 Service(또는 Action)에서 클라이언트를 넘겨 부른다. 같은 쿼리가 이미 있으면 재사용한다.",
        })),
      ],
      "no-console": ["error", { allow: ["warn", "error", "info"] }],
      // 사용자 앱(.eslintrc.json)과 같은 순서: 외부 → 내부(@/) → 상대경로
      "import/order": [
        "error",
        {
          groups: [
            "builtin",
            "external",
            "internal",
            ["parent", "sibling"],
            "index",
            "object",
            "type",
          ],
          pathGroups: [
            { pattern: "@/**", group: "internal", position: "after" },
          ],
          "newlines-between": "always",
          alphabetize: { order: "asc", caseInsensitive: true },
        },
      ],
    },
  },
  {
    files: ["src/repositories/**", "src/**/*.test.ts"],
    rules: { "no-restricted-properties": "off" },
  },
  {
    // Action·Service는 src/lib/supabase 팩토리로만 클라이언트를 만든다(키 읽기·server-only를 한 곳에 모으기 위해)
    files: ["src/actions/**", "src/services/**"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@supabase/*"],
              allowTypeImports: true,
              message:
                "Supabase 클라이언트는 @/lib/supabase/admin(createAdminClient, Service Role)이나 @/lib/supabase/server(세션)로만 만든다. 키와 server-only 보호가 그 파일들에 있다.",
            },
          ],
        },
      ],
    },
  },
  {
    // 클라이언트 팩토리와 세션 갱신 proxy
    files: ["src/lib/**", "src/proxy.ts"],
    rules: { "@typescript-eslint/no-restricted-imports": "off" },
  },
  {
    files: ["src/lib/supabase/admin.ts"],
    rules: { "no-restricted-syntax": ["error", ...likesCountSelectors] },
  },
  {
    // 화면 쪽(page·컴포넌트·훅·공통)은 Server Action만 부른다. Service·Repository는 서버 전용이라 화면이 직접 부르면 권한 확인(requireAdmin)을 건너뛴다
    files: ["src/app/**", "src/components/**", "src/commons/**"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/services/*",
                "**/services/*",
                "@/repositories/*",
                "**/repositories/*",
              ],
              message:
                "화면 코드는 Service·Repository 대신 src/actions/의 Server Action을 부른다(흐름: 훅 → Action(requireAdmin) → Service → Repository). 필요한 Action이 없으면 첫 줄에 requireAdmin()을 넣어 새로 만든다. 타입은 src/commons/types/에서 가져온다.",
            },
          ],
        },
      ],
    },
  },
  {
    // 컴포넌트·공통 모듈은 이름 내보내기만 쓴다(사용자 앱과 같은 규칙). Next가 default를 요구하는 src/app 파일은 범위 밖
    files: ["src/components/**", "src/commons/**"],
    rules: { "import/no-default-export": "error" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
])

export default eslintConfig
