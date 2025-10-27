import React from 'react';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import { universitiesAPI } from '../services/api';

const UniversityDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  const { data, isLoading, error } = useQuery(
    ['university', id],
    () => universitiesAPI.getById(id!),
    { 
      select: (data) => data.data,
      enabled: !!id 
    }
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
          Сургуулийн мэдээлэл олдсонгүй.
        </Alert>
      </Container>
    );
  }

  const university = data.university;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {university.name}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        {university.description}
      </Typography>

      {/* University details will be implemented here */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Сургуулийн мэдээлэл
        </Typography>
        <Typography variant="body2">
          Хот: {university.location.city}
        </Typography>
        <Typography variant="body2">
          Төрөл: {university.type}
        </Typography>
        {university.establishedYear && (
          <Typography variant="body2">
            Үүсгэн байгуулагдсан: {university.establishedYear}
          </Typography>
        )}
      </Box>
    </Container>
  );
};

export default UniversityDetailPage;
