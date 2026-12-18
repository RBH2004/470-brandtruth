## BrandTruth Application - Fully Workable

### Project Status
All services are running and the project is fully operational:

### Running Services
- **NestJS Backend API**: http://localhost:3000
- **Vite Frontend**: http://localhost:5173
- **Python ML Service**: http://localhost:5001

### Demo Access
Log in with any account using password: `BrandTruth@123`

### Demo Accounts
| Role | Email | Trust |
|------|-------|-------|
| Admin | admin@brandtruth.test | 3.0 |
| Moderator | moderator@brandtruth.test | 2.5 |
| Brand Admin | brand@brandtruth.test | 1.0 |
| Customer | nabila@brandtruth.test | 1.0 |
| Customer | rahim@brandtruth.test | 1.4 |
| Customer | tahmid@brandtruth.test | 1.8 |
| Customer | sadia@brandtruth.test | 0.6 |
| Customer | farhana@brandtruth.test | 2.2 |

### Seed Data
- 201 products, 263 variants, 852 listings
- 35,054 price observations over 182 days
- 9 demo submissions with various statuses
- P1-P9 platform features fully seeded
- Python ML sentiment labels applied to 301 reviews

### Key Endpoints
```
GET  /api/health                    → API health check
GET  /api/python/status             → Python ML service status
GET  /api/matching/evaluation       → Matching precision/recall
POST /api/auth/login                → Login (form auth)
```

### Output Addresses
- **Frontend UI**: http://localhost:5173
- **Backend API**: http://localhost:3000  
- **Python ML Service**: http://localhost:5001