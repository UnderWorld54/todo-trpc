# Todo List avec tRPC

Application pédagogique illustrant les concepts fondamentaux de **tRPC** avec Next.js, Prisma et React Query.

## Démarrage rapide

```bash
# Installer les dépendances
npm install

# Créer la base de données SQLite et appliquer les migrations
npx prisma migrate dev

# Générer le client Prisma
npx prisma generate

# Lancer le serveur de développement
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Architecture

```
src/
├── app/
│   ├── api/trpc/[trpc]/route.ts   ← Route API qui connecte tRPC à Next.js
│   ├── layout.tsx                  ← Layout racine avec le Provider
│   ├── page.tsx                    ← UI de la todo list (composant client)
│   └── providers.tsx               ← Setup QueryClient + tRPC client
├── generated/prisma/               ← Client Prisma généré (ne pas modifier)
├── lib/
│   └── prisma.ts                   ← Singleton du client Prisma
├── server/
│   ├── trpc.ts                     ← Initialisation tRPC, context, middleware
│   └── routers/
│       ├── _app.ts                 ← Router racine (combine les sous-routers)
│       └── todo.ts                 ← Router todo (getAll, create, toggle, delete)
└── utils/
    └── trpc.ts                     ← Hooks React typés via createTRPCReact
```

## 4 concepts clés de tRPC

### 1. Type-safety end-to-end sans codegen

Le client n'importe que le **type** `AppRouter` du serveur (`src/server/routers/_app.ts`). Aucun code serveur ne se retrouve dans le bundle client. TypeScript infère automatiquement les types d'input/output de chaque procedure.

→ Voir `src/utils/trpc.ts` et l'usage dans `src/app/page.tsx`

### 2. Query vs Mutation

- **Query** (`getAll`) : lecture de données, appelée automatiquement par `useQuery()`
- **Mutation** (`create`, `toggle`, `delete`) : écriture, déclenchée manuellement via `mutate()`

→ Voir `src/server/routers/todo.ts`

### 3. Validation avec Zod

Chaque mutation définit un schéma Zod pour son input. Zod valide les données au runtime **et** génère le type TypeScript correspondant. Si le client envoie des données invalides, tRPC retourne une erreur avant même que la procedure ne s'exécute.

→ Voir les `.input(z.object({...}))` dans `src/server/routers/todo.ts`

### 4. Context et Middleware

- Le **context** (`createTRPCContext`) fournit des ressources partagées (ici le client Prisma) à toutes les procedures
- Le **middleware** (`loggerMiddleware`) s'intercale dans le pipeline de chaque procedure pour ajouter du comportement transverse (ici : logging du temps d'exécution)

→ Voir `src/server/trpc.ts`

## Bonus : Optimistic Updates

La mutation `toggle` utilise les optimistic updates de React Query pour mettre à jour l'UI immédiatement, sans attendre la réponse du serveur. En cas d'erreur, l'état précédent est restauré.

→ Voir la section `toggleTodo` dans `src/app/page.tsx`
