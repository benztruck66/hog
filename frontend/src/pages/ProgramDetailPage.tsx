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
import { programsAPI } from '../services/api';

const ProgramDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  
  const { data, isLoading, error } = useQuery(
    ['program', id],
    () => programsAPI.getById(id!),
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
          Мэргэжлийн мэдээлэл олдсонгүй.
        </Alert>
      </Container>
    );
  }

  const program = data.program;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        {program.name}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        {program.description}
      </Typography>

      {/* Program details will be implemented here */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Мэргэжлийн мэдээлэл
        </Typography>
        <Typography variant="body2">
          Сургууль: {typeof program.university === 'object' ? program.university.name : 'Сургууль'}
        </Typography>
        <Typography variant="body2">
          Зэрэг: {program.degree}
        </Typography>
        <Typography variant="body2">
          Хугацаа: {program.duration} жил
        </Typography>
        <Typography variant="body2">
          Хэл: {program.language}
        </Typography>
      </Box>
    </Container>
  );
};

export default ProgramDetailPage;
