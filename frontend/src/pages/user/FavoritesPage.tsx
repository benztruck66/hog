import React from 'react';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useQuery } from 'react-query';
import { usersAPI } from '../services/api';

const FavoritesPage: React.FC = () => {
  const { data, isLoading, error } = useQuery(
    'user-favorites',
    () => usersAPI.getFavorites(),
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
          Дуртай жагсаалтын мэдээлэл авахад алдаа гарлаа.
        </Alert>
      </Container>
    );
  }

  const favorites = data.favorites;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Дуртай жагсаалт
      </Typography>
      
      <Box sx={{ mt: 4 }}>
        {favorites.length === 0 ? (
          <Typography variant="body1" color="text.secondary">
            Та одоогоор дуртай мэргэжил сонгоогүй байна.
          </Typography>
        ) : (
          <Typography variant="body1">
            {favorites.length} дуртай мэргэжил олдлоо.
          </Typography>
        )}
      </Box>
    </Container>
  );
};

export default FavoritesPage;
