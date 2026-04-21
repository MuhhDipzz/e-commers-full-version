#!/bin/bash
# Script to create all API route files

mkdir -p app/api/auth/\[...nextauth\]
mkdir -p app/api/products/\[id\]
mkdir -p app/api/cart/\[id\]
mkdir -p app/api/orders/\[id\]
mkdir -p app/api/addresses/\[id\]
mkdir -p app/api/profile
mkdir -p app/api/categories
mkdir -p app/api/reviews
mkdir -p app/api/payment-methods
mkdir -p app/api/notification-settings
mkdir -p app/api/upload

echo "API route directories created successfully!"
echo "Now copy the route files from the 'api-routes' folder to their respective locations"
