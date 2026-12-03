# MOTOBOND INDUSTRIES – Inventory Management System

## Project Overview
Motobond Industries Inventory Management System (MB-SIMS) is a web-based application designed to manage inventory, product stock, material receiving, material cutting, and customer enquiries.

## Features
- Product management
- Inventory and stock tracking
- Receive stock
- Cut stock with insufficient-stock validation
- Customer quote enquiries
- MongoDB database integration
- Responsive web interface

## Technology Stack
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js and Express.js
- Database: MongoDB Atlas
- Database ODM: Mongoose

## Project Structure
- `public/` – Frontend files
- `src/` – Backend application
- `src/config/` – Database configuration
- `src/controllers/` – Application controllers
- `src/models/` – Database models
- `src/routes/` – API routes

## Local Setup

1. Clone this repository.
2. Install dependencies:

   `npm install`

3. Create a `.env` file in the project root.
4. Configure your environment variables:

   `PORT=5000`  
   `NODE_ENV=development`  
   `MONGO_URI=your_mongodb_connection_string`  
   `JWT_SECRET=your_secret_here`  
   `JWT_EXPIRES_IN=7d`

5. Start the application:

   `npm start`

6. Open `http://localhost:5000` in your browser.

## Security
Never commit `.env` files, database passwords, or private credentials to GitHub.

## Project Repository
https://github.com/sowndarya23-tech/MOTOBOND_INDUSTRIES_APPLICATIONS

## License
All rights reserved. Motobond Industries.
