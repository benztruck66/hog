import React from 'react';
import {
  Container,
  Typography,
  Box,
} from '@mui/material';

const AdminDashboard: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Админ панел
      </Typography>
      
      <Box sx={{ mt: 4 }}>
        <Typography variant="body1">
          Админ панелын функцууд энд байрлана.
        </Typography>
      </Box>
    </Container>
  );
};

export default AdminDashboard;
