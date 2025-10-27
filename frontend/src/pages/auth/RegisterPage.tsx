import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link,
  Alert,
  CircularProgress,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const schema = yup.object({
  firstName: yup.string().required('Нэр заавал оруулах ёстой'),
  lastName: yup.string().required('Овог заавал оруулах ёстой'),
  email: yup.string().email('Зөв имэйл хаяг оруулна уу').required('Имэйл заавал оруулах ёстой'),
  password: yup.string().min(6, 'Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой').required('Нууц үг заавал оруулах ёстой'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Нууц үг таарахгүй байна'),
  phone: yup.string(),
  dateOfBirth: yup.string(),
  gender: yup.string(),
});

type RegisterFormData = yup.InferType<typeof schema>;

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    setError('');
    
    try {
      const { confirmPassword, ...registerData } = data;
      await registerUser(registerData);
      navigate('/profile');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Бүртгэлд алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="md" sx={{ py: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Typography component="h1" variant="h4" fontWeight="bold">
            Бүртгүүлэх
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Шинэ бүртгэл үүсгэхийн тулд мэдээллээ бөглөнө үү
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                {...register('firstName')}
                required
                fullWidth
                id="firstName"
                label="Нэр"
                name="firstName"
                autoComplete="given-name"
                error={!!errors.firstName}
                helperText={errors.firstName?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...register('lastName')}
                required
                fullWidth
                id="lastName"
                label="Овог"
                name="lastName"
                autoComplete="family-name"
                error={!!errors.lastName}
                helperText={errors.lastName?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...register('email')}
                required
                fullWidth
                id="email"
                label="Имэйл хаяг"
                name="email"
                autoComplete="email"
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...register('password')}
                required
                fullWidth
                name="password"
                label="Нууц үг"
                type="password"
                id="password"
                autoComplete="new-password"
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...register('confirmPassword')}
                required
                fullWidth
                name="confirmPassword"
                label="Нууц үг давтах"
                type="password"
                id="confirmPassword"
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...register('phone')}
                fullWidth
                id="phone"
                label="Утасны дугаар"
                name="phone"
                autoComplete="tel"
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...register('dateOfBirth')}
                fullWidth
                id="dateOfBirth"
                label="Төрсөн огноо"
                name="dateOfBirth"
                type="date"
                InputLabelProps={{ shrink: true }}
                error={!!errors.dateOfBirth}
                helperText={errors.dateOfBirth?.message}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth error={!!errors.gender}>
                <InputLabel id="gender-label">Хүйс</InputLabel>
                <Select
                  {...register('gender')}
                  labelId="gender-label"
                  id="gender"
                  label="Хүйс"
                >
                  <MenuItem value="Эрэгтэй">Эрэгтэй</MenuItem>
                  <MenuItem value="Эмэгтэй">Эмэгтэй</MenuItem>
                  <MenuItem value="Бусад">Бусад</MenuItem>
                </Select>
                {errors.gender && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                    {errors.gender.message}
                  </Typography>
                )}
              </FormControl>
            </Grid>
          </Grid>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2, py: 1.5 }}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Бүртгүүлэх'}
          </Button>
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2">
              Аль хэдийн бүртгэлтэй юу?{' '}
              <Link component={RouterLink} to="/login" variant="body2">
                Энд дарж нэвтрэнэ үү
              </Link>
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default RegisterPage;
