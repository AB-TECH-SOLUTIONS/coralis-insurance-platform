# Assurances Les Coralis — plateforme V1

Socle de départ pour le site public et l'espace d'administration.

## Prérequis
- Node.js 20.9+
- Un projet Supabase indépendant de GENEA
- npm

## Installation
```bash
npm install
cp .env.example .env.local
```
Renseigner les variables Supabase dans `.env.local`.

## Base de données
Exécuter `supabase/migrations/0001_initial_schema.sql` dans l'éditeur SQL Supabase.

Créer ensuite un bucket Storage **privé** nommé `prospect-documents`.
Le dépôt public passe par l'API serveur qui utilise la clé service role ; cette clé ne doit jamais être exposée au navigateur.

## Démarrage
```bash
npm run dev
```
Ouvrir http://localhost:3000.

## État du socle
- Site public : première interface de demande automobile.
- Validation du téléphone camerounais : 9 chiffres après +237.
- Date saisie via calendrier.
- Upload multiple PDF/JPG/JPEG/PNG.
- API serveur pour enregistrer demande et documents.
- Espace admin : écran de connexion et tableau de bord à compléter avec la politique de création des comptes et les rôles.
- Les migrations SQL prévoient les entités multi-produits, demandes, véhicules, documents et journal d'activité.

## Avant mise en production
1. Configurer l'authentification Supabase et créer les comptes administrateurs individuellement.
2. Finaliser les politiques RLS et les contrôles d'accès admin.
3. Ajouter CAPTCHA / limitation de débit et contrôle antivirus des fichiers.
4. Configurer sauvegardes, rétention, consentement et mentions légales.
5. Tester les parcours sur mobile et ordinateur.

Ce dépôt est une première base de développement, pas encore un service prêt à recevoir des documents sensibles en production.