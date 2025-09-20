# Node MVC CRUD: Suppliers & Products

## Quick start
```bash
npm install
cp .env.example .env
# edit .env if needed
npm run seed     # optional: seed sample data
npm run dev      # start with nodemon
# or: npm start
```

- Open http://localhost:3000
- Suppliers: `/suppliers`
- Products: `/products`

## Notes
- Product has a `supplier` field referencing `Supplier` (`ObjectId`).
- Views are EJS templates.
- Method Override enables HTML forms to perform PUT/DELETE via `?_method=PUT`.
- Basic validation is implemented with `express-validator`.
