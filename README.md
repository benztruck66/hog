# Их дээд сургуулиудын элсэгчидэд зориулсан мэдээллийн нэгдсэн систем

Энэхүү систем нь Монгол улсын их дээд сургуулиудын мэдээлэл, мэргэжлүүд, элсэлтийн шаардлага зэргийг нэг дороос олж мэдэх боломжийг оюутнуудад олгодог веб систем юм.

## 🚀 Онцлогууд

- **Сургуулиудын мэдээлэл**: Бүх сургуулийн дэлгэрэнгүй мэдээлэл
- **Мэргэжлүүдийн жагсаалт**: Сургууль бүрийн мэргэжлүүдийн бүрэн мэдээлэл
- **Хэрэглэгчийн бүртгэл**: Хувийн профайл болон өргөдөл гаргах боломж
- **Хайлт болон шүүлтүүр**: Сургууль, мэргэжил, хот зэргээр хайх боломж
- **Дуртай жагсаалт**: Сонирхож буй мэргэжлүүдийг хадгалах боломж
- **Өргөдөл гаргах**: Онлайн өргөдөл гаргах систем
- **Админ панел**: Сургууль, мэргэжлүүдийг удирдах боломж

## 🛠 Технологийн стек

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Material-UI** - Component library
- **React Router** - Navigation
- **React Query** - Data fetching
- **React Hook Form** - Form handling
- **Yup** - Schema validation
- **Axios** - HTTP client

## 📁 Төслийн бүтэц

```
├── backend/
│   ├── models/           # MongoDB схемүүд
│   ├── routes/           # API route-ууд
│   ├── middleware/       # Middleware функцууд
│   ├── server.js         # Серверийн гол файл
│   └── package.json      # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/   # React компонентууд
│   │   ├── pages/        # Хуудаснууд
│   │   ├── contexts/     # React contexts
│   │   ├── services/     # API сервисүүд
│   │   ├── types/        # TypeScript төрлүүд
│   │   └── App.tsx       # Гол App компонент
│   ├── public/           # Статик файлууд
│   └── package.json      # Frontend dependencies
└── README.md
```

## 🚀 Суулгах заавар

### Шаардлага
- Node.js (v16+)
- MongoDB (v4.4+)
- npm эсвэл yarn

### Backend суулгах

1. Backend хавтас руу орно:
```bash
cd backend
```

2. Dependencies суулгана:
```bash
npm install
```

3. Environment файл үүсгэнэ:
```bash
cp .env.example .env
```

4. `.env` файлыг тохируулна:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/university_info_system
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

5. MongoDB серверийг эхлүүлнэ

6. Backend серверийг эхлүүлнэ:
```bash
npm run dev
```

### Frontend суулгах

1. Frontend хавтас руу орно:
```bash
cd frontend
```

2. Dependencies суулгана:
```bash
npm install
```

3. Frontend серверийг эхлүүлнэ:
```bash
npm start
```

## 📖 API баримт бичиг

### Authentication Endpoints

#### POST /api/auth/register
Хэрэглэгч бүртгүүлэх
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "Бат",
  "lastName": "Дорж"
}
```

#### POST /api/auth/login
Хэрэглэгч нэвтрэх
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET /api/auth/me
Одоогийн хэрэглэгчийн профайл авах

### Universities Endpoints

#### GET /api/universities
Бүх сургуулиудыг авах (pagination, filtering)
Query parameters:
- `page`: Хуудасны дугаар
- `limit`: Хуудас бүрт хэдэн item
- `search`: Хайлтын үг
- `type`: Сургуулийн төрөл (Улсын, Хувийн, Хамтарсан)
- `city`: Хот

#### GET /api/universities/:id
Тодорхой сургуулийн мэдээлэл авах

#### POST /api/universities
Шинэ сургууль үүсгэх (Admin only)

### Programs Endpoints

#### GET /api/programs
Бүх мэргэжлүүдийг авах (pagination, filtering)
Query parameters:
- `page`: Хуудасны дугаар
- `limit`: Хуудас бүрт хэдэн item
- `search`: Хайлтын үг
- `university`: Сургуулийн ID
- `degree`: Зэрэг (Бакалавр, Магистр, Доктор, Диплом)
- `faculty`: Факультет
- `language`: Хэл

#### GET /api/programs/:id
Тодорхой мэргэжлийн мэдээлэл авах

#### POST /api/programs/:id/favorite
Мэргэжлийг дуртай жагсаалтад нэмэх

## 🗄 Мэдээллийн сангийн загвар

### User (Хэрэглэгч)
- Хувийн мэдээлэл (нэр, имэйл, утас гэх мэт)
- Боловсролын мэдээлэл
- Өргөдлүүд
- Дуртай жагсаалт

### University (Сургууль)
- Үндсэн мэдээлэл (нэр, төрөл, байршил)
- Холбоо барих мэдээлэл
- Мэргэжлүүдийн жагсаалт
- Элсэлтийн шаардлага

### Program (Мэргэжил)
- Үндсэн мэдээлэл (нэр, код, зэрэг)
- Суралцах хугацаа, хэл
- Элсэлтийн шаардлага
- Сургалтын төлбөр

## 🔐 Эрх
- **Student**: Энгийн хэрэглэгч
- **University Admin**: Сургуулийн админ
- **Admin**: Системийн админ

## 🧪 Тест хийх

### Backend тест
```bash
cd backend
npm test
```

### Frontend тест
```bash
cd frontend
npm test
```

## 📦 Production-д суулгах

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
```

## 🤝 Хувь нэмэр оруулах

1. Fork хийх
2. Feature branch үүсгэх (`git checkout -b feature/AmazingFeature`)
3. Commit хийх (`git commit -m 'Add some AmazingFeature'`)
4. Push хийх (`git push origin feature/AmazingFeature`)
5. Pull Request нээх

## 📝 Лиценз

Энэ төсөл MIT лицензтэй байна. Дэлгэрэнгүй мэдээллийг [LICENSE](LICENSE) файлаас харна уу.

## 📞 Холбоо барих

- Email: info@university-info.mn
- Phone: +976 11 123456

## 🙏 Талархал

Энэхүү системийг хөгжүүлэхэд хувь нэмэр оруулсан бүх хүмүүст талархал илэрхийлье.
