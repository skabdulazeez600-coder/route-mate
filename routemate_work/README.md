# RouteMate – Smart Ride Sharing Platform

## 1. Project Overview

RouteMate is a smart ride-sharing platform designed to connect people travelling on the same or similar routes. It helps users share available seats, split travel expenses and make journeys more convenient and affordable.

The platform allows users to create trips, search for available rides, send ride requests and connect with other travellers.

## 2. Problem Statement

Many people travel to the same destinations but use separate vehicles, resulting in higher travel expenses and inefficient use of available seats.

RouteMate aims to solve this problem by providing a common platform where travellers can find and share rides.

## 3. Objectives

- Connect people travelling on similar routes.
- Reduce individual transportation costs.
- Improve the utilization of available vehicle seats.
- Make ride searching and booking easier.
- Provide a rating system to encourage trust among users.

## 4. Main Features

### User Management
- User registration and login.
- Manage user information.
- View user details.

### Trip Management
- Create new trips.
- Add starting point and destination.
- Specify travel date and available seats.
- View available trips.

### Ride Search
- Search for trips based on travel routes.
- Find suitable rides.
- Check available seats.

### Ride Requests
- Send requests to join a trip.
- Accept or reject ride requests.
- Manage trip requests.

### Rating System
- Rate other users after a trip.
- Provide feedback and comments.
- View ratings and reviews.

## 5. Technologies Used

- Frontend: HTML, CSS and JavaScript (update if your actual frontend uses a different framework).
- Backend: Node.js.
- Database: Supabase.
- Database Engine: PostgreSQL.
- Development Environment: Visual Studio Code.
- Version Control: Git and GitHub.

## 6. Database Structure

RouteMate uses Supabase to store and manage application data.

Main database tables:

| Table | Purpose |
|---|---|
| users | Stores user information |
| trips | Stores trip details |
| requests | Stores ride requests |
| ratings | Stores user ratings and feedback |

## 7. Project Architecture

The application connects the frontend, backend and Supabase database.

1. Users interact with the application.
2. Application logic processes user actions.
3. Supabase
