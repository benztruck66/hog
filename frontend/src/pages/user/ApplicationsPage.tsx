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

const ApplicationsPage: React.FC = () => {
  const { data, isLoading, error } = useQuery(
    'user-applications',
    () => usersAPI.getApplications(),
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
          Өргөдлүүдийн мэдээлэл авахад алдаа гарлаа.
        </Alert>
      </Container>
    );
  }

  const applications = data.applications;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Миний өргөдлүүд
      </Typography>
      
      <Box sx={{ mt: 4 }}>
        {applications.length === 0 ? (
          <Typography variant="body1" color="text.secondary">
            Та одоогоор өргөдөл гаргаагүй байна.
          </Typography>
        ) : (
          <Typography variant="body1">
            {applications.length} өргөдөл олдлоо.
          </Typography>
        )}
      </Box>
    </Container>
  );
};

export default ApplicationsPage;
