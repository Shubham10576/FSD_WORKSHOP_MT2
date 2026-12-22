# Product Inventory Management API

FSD Workshop-1, MT-2 Practical, **Set C**  
**Student:** Shubham Tiwari | **Roll No:** 2503202001143

A REST API that performs Create, Read, Update, and Delete operations on products, built with Node.js, Express.js, MongoDB, and Mongoose.

## Build Requirements

- Database: `inventoryDB`
- Connection string: `mongodb://127.0.0.1:27017/inventoryDB`
- Mongoose model: `Product`
- Collection: `products`
- Port: `3000`
- All application code is kept in `server.js`.

## Project Structure

```
FSD_MT2_ShubhamTiwari_2503202001143/
├── server.js
├── package.json
├── package-lock.json
├── README.md
└── .gitignore
```

## Product Schema

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | String | Yes | Product name |
| `category` | String | Yes | Product category |
| `price` | Number | Yes | Price of one unit (non-negative JSON number) |
| `quantity` | Number | Yes | Available quantity (non-negative JSON number) |

## API Endpoints

| Method | Route | Action | Success |
|---|---|---|---|
| `POST` | `/products` | Create and save a product, return it | `201` |
| `GET` | `/products` | Return all products | `200` |
| `PUT` | `/products/:id` | Update a product by ID | `200` |
| `DELETE` | `/products/:id` | Delete a product by ID | `200` |

## Setup & Run

Prerequisites: Node.js (18 or later) and a MongoDB server running locally.

```bash
cd FSD_MT2_ShubhamTiwari_2503202001143
npm install
node server.js
```

Expected console output:

```
MongoDB connected
Server running on http://localhost:3000
```

## Error Handling

All errors return JSON in the format `{ "message": "..." }`:

- `400` — Missing field, wrong type (including numeric strings like `"799"`), negative value, empty PUT body, or malformed JSON
- `404` — Valid-format ID that does not exist, or invalid ID format (e.g. `123`)
- `500` — Unexpected server error

## Testing (Postman or Thunder Client)

Set header `Content-Type: application/json` for POST and PUT.

1. **Create** `POST http://localhost:3000/products`:
   - `{ "name": "Wireless Mouse", "category": "Electronics", "price": 799, "quantity": 25 }`
   - `{ "name": "Notebook", "category": "Stationery", "price": 60, "quantity": 200 }`
   - `{ "name": "Water Bottle", "category": "Home", "price": 349, "quantity": 40 }`
2. **Read** `GET http://localhost:3000/products`
3. **Update** `PUT http://localhost:3000/products/<_id>` with `{ "price": 749, "quantity": 20 }`
4. **Delete** `DELETE http://localhost:3000/products/<_id>`
5. **Error checks:**
   - PUT/DELETE `000000000000000000000000` → `404`
   - PUT/DELETE `123` → `404`
   - POST with `"price": "abc"` → `400`
