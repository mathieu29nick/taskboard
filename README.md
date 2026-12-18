# Taskboard

Taskboard est une application Fullstack de gestion de tâches
sous forme de tableau Kanban, permettant d'organiser les tâches,
de suivre leur progression et de les assigner aux membres
d'une équipe.

## 1. Fonctionnalités

- Tableau Kanban composé de trois colonnes :
  To do, In progress et Done.
- Création, modification et suppression des tâches.
- Gestion des priorités.
- Assignation et désassignation des utilisateurs.
- Recherche de tâches par titre.
- Filtrage combiné par statut et utilisateur assigné.
- Compteurs de tâches par colonne.
- Statistiques globales du tableau.
- Mise à jour optimiste du statut avec rollback en cas d'erreur.
- Validation des données côté client et côté serveur.
- Gestion des états de chargement, d'erreur et des listes vides.
- Interface responsive.

## 2. Stack technique

### Frontend

- Next.js (App Router)
- React
- TypeScript
- Zustand
- Tailwind CSS
- React Hook Form
- Zod
- Lucide React
- Vitest
- React Testing Library

### Backend

- NestJS
- TypeScript
- Prisma ORM
- SQLite
- Class Validator
- Class Transformer
- Jest
- Supertest

## 3. Architecture du projet

Le projet est organisé sous forme de monorepo à l'aide
de npm workspaces.

```text
taskboard/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   ├── schema.prisma
│   │   │   └── seed.ts
│   │   ├── src/
│   │   │   ├── prisma/
│   │   │   ├── tasks/
│   │   │   └── users/
│   │   ├── test/
│   │   ├── .env.example
│   │   └── package.json
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   ├── components/
│       │   ├── lib/
│       │   ├── schemas/
│       │   ├── stores/
│       │   ├── test/
│       │   └── types/
│       ├── .env.example
│       └── package.json
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

Cette organisation permet de centraliser la gestion
des dépendances tout en conservant une séparation claire
entre le Frontend et le Backend.

## 4. Installation et lancement

### Prérequis

- Node.js 24.15.0
- npm
- Git

### 4.1. Cloner le repository

```bash
git clone https://github.com/mathieu29nick/taskboard.git
cd taskboard
```

### 4.2. Installer les dépendances

Depuis la racine du projet :

```bash
npm install
```

### 4.3. Configurer les variables d'environnement

#### Backend

Créer le fichier `apps/api/.env` à partir du fichier
`apps/api/.env.example`.

```env
DATABASE_URL="file:./dev.db"
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

#### Frontend

Créer le fichier `apps/web/.env.local` à partir du fichier
`apps/web/.env.example`.

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4.4. Initialiser la base de données

Depuis la racine du projet :

```bash
npm run db:generate -w apps/api
npm run db:deploy -w apps/api
npm run db:seed -w apps/api
```

Ces commandes permettent de :

- Générer le client Prisma.
- Appliquer les migrations de la base de données.
- Initialiser les utilisateurs de démonstration.

Le script de seed crée quatre utilisateurs disponibles
pour l'assignation des tâches.

SQLite ne nécessite pas l'installation d'un serveur
de base de données supplémentaire.

### 4.5. Démarrer l'application

Dans un premier terminal, démarrer le Backend :

```bash
npm run dev:api
```

Dans un second terminal, démarrer le Frontend :

```bash
npm run dev:web
```

L'application est accessible aux adresses suivantes :

- Frontend : http://localhost:3000
- Backend : http://localhost:3001

### 4.6. Consulter la base de données

Il est possible de consulter et de gérer les données
à l'aide de Prisma Studio.

```bash
npm run db:studio -w apps/api
```

Prisma Studio est accessible à l'adresse suivante :

http://localhost:5555

## 5. API REST

### Endpoints disponibles

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | /tasks | Récupérer les tâches |
| GET | /tasks/:id | Récupérer une tâche |
| POST | /tasks | Créer une tâche |
| PATCH | /tasks/:id | Modifier une tâche |
| DELETE | /tasks/:id | Supprimer une tâche |
| GET | /users | Récupérer les utilisateurs |

### Filtrage des tâches

L'endpoint `GET /tasks` accepte les paramètres
de recherche facultatifs suivants :

| Paramètre | Description |
|-----------|-------------|
| search | Recherche par titre |
| status | Filtrage par statut |
| assigneeId | Filtrage par utilisateur assigné |

Exemple :

```http
GET /tasks?status=TODO&search=API
```

Les différents paramètres peuvent être combinés.

### Exemple de création d'une tâche

```http
POST /tasks
Content-Type: application/json
```

```json
{
  "title": "Implement REST API",
  "description": "Create task management endpoints",
  "status": "TODO",
  "priority": "HIGH",
  "assigneeId": null
}
```

### Exemple de changement de statut

```http
PATCH /tasks/:id
Content-Type: application/json
```

```json
{
  "status": "IN_PROGRESS"
}
```

### Exemple de désassignation

```http
PATCH /tasks/:id
Content-Type: application/json
```

```json
{
  "assigneeId": null
}
```

### Codes de réponse HTTP

| Code | Description |
|------|-------------|
| 200 | Récupération ou modification réussie |
| 201 | Création réussie |
| 204 | Suppression réussie |
| 400 | Données invalides ou erreur de validation |
| 404 | Tâche introuvable |

## 6. Modèle de données

### Task

| Champ | Type | Description |
|-------|------|-------------|
| id | String | Identifiant unique |
| title | String | Titre obligatoire |
| description | String? | Description facultative |
| status | Enum | Statut de la tâche |
| priority | Enum | Niveau de priorité |
| assigneeId | String? | Identifiant de l'utilisateur assigné |
| createdAt | DateTime | Date de création |
| updatedAt | DateTime | Date de modification |

### User

| Champ | Type | Description |
|-------|------|-------------|
| id | String | Identifiant unique |
| name | String | Nom de l'utilisateur |
| email | String | Adresse email unique |
| createdAt | DateTime | Date de création |

### Relations

Un utilisateur peut être assigné à plusieurs tâches.

Une tâche peut être assignée à un seul utilisateur
ou rester non assignée.

### Statuts disponibles

- TODO
- IN_PROGRESS
- DONE

### Priorités disponibles

- LOW
- MEDIUM
- HIGH

## 7. Choix techniques

### Monorepo

L'utilisation de npm workspaces permet de regrouper
les deux applications dans un seul repository,
de centraliser la gestion des dépendances et
de simplifier les commandes d'installation,
de lancement et de compilation.

### Next.js

Next.js a été choisi pour son intégration avec React,
son système de routing et son support natif de TypeScript.

L'App Router permet de structurer l'application
et de séparer les Server Components des Client Components.

Les composants nécessitant des interactions utilisateur
et l'accès au store Zustand sont des Client Components.

### NestJS

NestJS permet de structurer le Backend autour
de modules, contrôleurs et services.

Les contrôleurs sont responsables de la gestion
des requêtes HTTP, tandis que les services
contiennent la logique métier et les interactions
avec la base de données.

Cette séparation facilite la maintenance,
l'évolution et les tests unitaires.

### Prisma et SQLite

SQLite a été choisi pour sa simplicité de configuration
et son adéquation avec la taille du projet.

Il permet de lancer l'application sans installer
ni configurer un serveur de base de données externe.

Prisma apporte un accès typé aux données,
la gestion des relations et des migrations.

Pour une application destinée à gérer un volume
plus important de données et d'utilisateurs,
PostgreSQL pourrait être envisagé.

### Zustand

Zustand a été choisi pour sa simplicité,
sa légèreté et son intégration avec React.

Le store centralise les états partagés suivants :

- Les tâches.
- Les utilisateurs.
- Les filtres.
- L'état des fenêtres modales.
- Les états de chargement.
- Les erreurs.
- Les modifications en cours.

Les actions asynchrones du store permettent
de communiquer avec l'API et de synchroniser
les données de l'application.

Les données dérivées, telles que les tâches filtrées,
les groupes par statut et les compteurs,
sont calculées à l'aide de sélecteurs afin d'éviter
la duplication des données dans le store.

### Mise à jour optimiste et rollback

Lorsqu'un utilisateur modifie le statut d'une tâche,
le store Zustand met immédiatement à jour
l'interface sans attendre la réponse du serveur.

Le fonctionnement est le suivant :

1. Sauvegarde de l'état précédent de la tâche.
2. Modification immédiate de son statut dans le store.
3. Envoi de la requête PATCH au Backend.
4. Synchronisation avec la réponse du serveur
   en cas de succès.
5. Restauration de l'état précédent et affichage
   d'un message d'erreur en cas d'échec.

Le rollback concerne uniquement la tâche modifiée
afin de ne pas affecter les autres tâches.

Les modifications simultanées sur une même tâche
sont également empêchées pendant une requête en cours.

Cette approche améliore la réactivité de l'interface
tout en maintenant la cohérence des données.

### Recherche et filtrage

Le Backend propose des paramètres de recherche
et de filtrage via l'API REST.

Pour cette application, le Frontend utilise
principalement des sélecteurs côté client
afin de permettre un filtrage instantané.

Ce choix est adapté au volume de données
d'un mini-tableau Kanban.

Pour un volume plus important, le filtrage pourrait
être effectué entièrement côté serveur,
avec un mécanisme de pagination.

### Client API

L'API Fetch native est utilisée pour communiquer
avec le Backend.

Les appels HTTP sont centralisés dans un client API
typé permettant d'uniformiser la gestion des requêtes,
des réponses et des erreurs.

Ce choix permet également de limiter
les dépendances externes.

### Validation des données

Côté Frontend, React Hook Form gère l'état local
des formulaires et Zod assure la validation
des données avant leur envoi.

Côté Backend, les DTOs et Class Validator permettent
de contrôler les données reçues par l'API.

Un ValidationPipe global est configuré afin de
rejeter les données invalides et les propriétés
non autorisées.

Cette double validation améliore l'expérience
utilisateur et garantit que les contrôles
ne reposent pas uniquement sur le Frontend.

### Tailwind CSS

Tailwind CSS permet de construire une interface
responsive et cohérente sans introduire
une bibliothèque de composants supplémentaire.

Les composants sont organisés par responsabilité
afin de faciliter leur réutilisation et leur maintenance.

## 8. Tests automatisés

Le projet contient 14 tests automatisés répartis
entre le Frontend et le Backend.

### 8.1. Tests unitaires Backend

Les tests unitaires sont réalisés avec Jest.

Ils couvrent les six scénarios suivants :

- Création d'une tâche.
- Validation d'un utilisateur assigné inexistant.
- Gestion d'une tâche introuvable.
- Modification du statut d'une tâche.
- Désassignation d'un utilisateur.
- Application combinée des filtres.

Exécution :

```bash
npm run test -w apps/api
```

### 8.2. Tests End-to-End Backend

Les tests E2E sont réalisés avec Jest et Supertest.

Ils couvrent les quatre scénarios suivants :

- Récupération des utilisateurs.
- Cycle CRUD complet d'une tâche.
- Rejet des données invalides.
- Rejet des propriétés non autorisées.

Exécution :

```bash
npm run test:e2e -w apps/api
```

Les tests E2E utilisent une base de données SQLite
dédiée afin de ne pas modifier les données
de développement.

### 8.3. Tests Frontend

Les tests Frontend sont réalisés avec Vitest
et React Testing Library.

#### Tests du store Zustand

- Mise à jour optimiste du statut d'une tâche.
- Rollback en cas d'échec de la requête API.

#### Tests du composant TaskCard

- Affichage des informations de la tâche
  et de l'utilisateur assigné.
- Déclenchement de l'action de changement de statut.

Exécution :

```bash
npm run test -w apps/web
```

### 8.4. Couverture de code

Backend :

```bash
npm run test:cov -w apps/api
```

Frontend :

```bash
npm run test:cov -w apps/web
```

## 9. Qualité du code

### Vérification ESLint

```bash
npm run lint -w apps/api
npm run lint -w apps/web
```

### Compilation du projet

```bash
npm run build
```

## 10. Perspectives d'amélioration

Avec davantage de temps, plusieurs fonctionnalités
pourraient être ajoutées :

- Déplacement des tâches par drag and drop.
- Persistance des préférences utilisateur.
- Tri des tâches par priorité ou date de création.
- Documentation interactive de l'API avec Swagger.
- Authentification et gestion des autorisations.
- Pagination et filtrage côté serveur.
- Collaboration en temps réel.
- Conteneurisation avec Docker.
- Mise en place d'un pipeline CI/CD.

### Gestion du temps réel

Pour permettre à plusieurs utilisateurs de travailler
simultanément sur le même tableau Kanban,
une communication en temps réel pourrait être mise
en place à l'aide des WebSocket Gateways de NestJS.

Lorsqu'une tâche est créée, modifiée ou supprimée,
le Backend diffuserait un événement aux clients connectés.

Le Frontend recevrait cet événement et mettrait
à jour le store Zustand sans nécessiter
de rafraîchissement de la page.

Une implémentation destinée à la production
devrait également prendre en compte :

- L'authentification des connexions.
- La gestion des modifications concurrentes.
- L'ordre des événements.
- La reconnexion automatique.
- La resynchronisation des données.

## 11. Utilisation de l'intelligence artificielle

ChatGPT a été utilisé comme assistant de développement
tout au long du projet, notamment pour :

- La réflexion sur l'architecture du projet.
- Les choix techniques.
- La génération et la structuration du code.
- La résolution des problèmes de dépendances.
- La mise en place des tests automatisés.
- La rédaction de la documentation.

Le code a été intégré progressivement dans le projet
et les différentes étapes ont fait l'objet
de vérifications et de tests locaux.

## 12. Temps de réalisation

Le temps total consacré à la réalisation du projet
est d'environ 4h30 heures, incluant :

- L'initialisation et la configuration du projet.
- Le développement du Backend et du Frontend.
- La mise en place des tests automatisés.
- La résolution des problèmes techniques.
- La rédaction de la documentation.

## 13. Auteur

Nick Mathieu RAKOTOMANANA