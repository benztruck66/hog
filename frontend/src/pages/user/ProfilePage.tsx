import React from 'react';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useQuery } from 'react-query';
import { authAPI } from '../services/api';

const ProfilePage: React.FC = () => {
  const { data, isLoading, error } = useQuery(
    'user-profile',
    () => authAPI.getProfile(),
    { select: (data) => data.data }
  );

  if (isLoading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">
          Профайлын мэдээлэл авахад алдаа гарлаа.
        </Alert>
      </Container>
    );
  }

  const user = data.user;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Миний профайл
      </Typography>
      
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Хувийн мэдээлэл
        </Typography>
        <Typography variant="body2">
          Нэр: {user.firstName} {user.lastName}
        </Typography>
        <Typography variant="body2">
          Имэйл: {user.email}
        </Typography>
        {user.phone && (
          <Typography variant="body2">
            Утас: {user.phone}
          </Typography>
        )}
        {user.gender && (
          <Typography variant="body2">
            Хүйс: {user.gender}
          </Typography>
        )}
      </Box>
    </Container>
  );
};

export default ProfilePage;
