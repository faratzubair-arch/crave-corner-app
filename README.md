# Crave Corner — Chinese & Fast Food Delivery App

A full-stack food ordering and real-time delivery tracking mobile & web application built with **React Native (Expo)**, **Node.js**, **Express**, and **MongoDB Atlas**.

## Key Features

### Customer Module
- **Authentication & Profile:** Sign up, login, view profile details, and edit name, phone number, and delivery address.
- **Interactive Menu & Search:** Browse categorized menus (*Chinese, Fast Food, Fries, Desserts*), search dishes in real time, select portion sizes (*Single, Half, Full, 6 pcs, 12 pcs*), and adjust cart quantities.
- **Live Order Tracking:** Track active deliveries with real-time rider GPS coordinates and direct map view.
- **Order History:** View past and ongoing orders with status badges.

### Manager Module
- **Live Order Management:** Monitor incoming customer orders and update order statuses (`Preparing`, `On the Way`, `Delivered`).
- **Menu Management:** Add new menu items, update prices/portions, or remove items dynamically.

### Rider Module
- **Live GPS Broadcasting:** Stream real-time device GPS coordinates to the server during active deliveries and mark orders as delivered.

## Tech Stack
- **Frontend:** React Native, Expo, Expo Location
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas (Mongoose ODM)

## Project Structure
```text
crave-corner/
├── backend/
│   ├── models/
│   │   ├── MenuItem.js
│   │   ├── Order.js
│   │   └── User.js
│   └── server.js
├── frontend/
│   ├── assets/
│   ├── screens/
│   │   ├── AuthScreen.js
│   │   ├── ManagerScreen.js
│   │   ├── MenuScreen.js
│   │   ├── OrderHistoryScreen.js
│   │   ├── ProfileScreen.js
│   │   ├── RiderScreen.js
│   │   └── TrackingScreen.js
│   └── App.js
├── .gitignore
└── README.md