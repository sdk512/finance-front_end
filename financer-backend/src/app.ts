// import express from 'express';
// import dotenv from 'dotenv';
// import companyRoutes from './routes/company.routes';
// import customerRoutes from './routes/customer.routes'
// import authRoutes from './routes/auth.routes';
// import loanRoutes from './routes/loan.routes';
// import paymentRoutes from './routes/payment.routes';


// dotenv.config();

// const app = express();

// app.use(express.json());
// app.use('/login', authRoutes);
// app.use('/companies', companyRoutes);
// app.use('/customers', customerRoutes)
// // app.use('/api', authRoutes);

// app.use('/loans', loanRoutes);
// app.use('/payments', paymentRoutes);

// const PORT = process.env.PORT || 3000;

// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });


// // src/app.ts
// import express from 'express';
// import dotenv from 'dotenv';
// import companyRoutes from './routes/company.routes';
// import customerRoutes from './routes/customer.routes';
// import loansRoutes from './routes/loans.routes';
// import paymentRoutes from './routes/payment.routes';
// import authRoutes from './routes/auth.routes';

// dotenv.config();

// const app = express();
// app.use(express.json());

// // Routes
// app.use('/api/companies', companyRoutes);
// app.use('/api/customers', customerRoutes);
// app.use('/api/loans', loansRoutes);
// app.use('/api/payments', paymentRoutes);
// app.use('/api/auth', authRoutes);

// // Server start
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on port ${PORT}`);
// });
import express from 'express';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import { refreshToken } from './middleware/refreshToken';
import companyRoutes from './routes/company.routes';
import customerRoutes from './routes/customer.routes';
import loansRoutes from './routes/loans.routes';
import paymentRoutes from './routes/payment.routes';

import cors from 'cors';



dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser()); // enable cookie parsing
// before routes
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Refresh token if near expiry
app.use(refreshToken);

app.use('/auth', authRoutes);
app.use('/companies', companyRoutes);
app.use('/customers', customerRoutes);
app.use('/loans', loansRoutes);
app.use('/payments', paymentRoutes);


app.listen(5000, () => {
  console.log('Server running on http://localhost:5000');
});

