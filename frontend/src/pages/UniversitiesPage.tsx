import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Pagination,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Search,
  LocationOn,
  School,
  FilterList,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { universitiesAPI } from '../services/api';
import { UniversityFilters } from '../types';

const UniversitiesPage: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<UniversityFilters>({
    page: 1,
    limit: 12,
  });

  const { data, isLoading, error } = useQuery(
    ['universities', filters],
    () => universitiesAPI.getAll(filters),
    { select: (data) => data.data }
  );

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ ...filters, search: event.target.value, page: 1 });
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters({ ...filters, [key]: value, page: 1 });
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
    setFilters({ ...filters, page });
  };

  const clearFilters = () => {
    setFilters({ page: 1, limit: 12 });
  };

  if (error) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">
          Сургуулиудыг авахад алдаа гарлаа. Дахин оролдоно уу.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Сургуулиуд
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Монгол улсын их дээд сургуулиудын бүрэн мэдээлэл
      </Typography>

      {/* Search and Filters */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Сургуулийн нэрээр хайх..."
              value={filters.search || ''}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Төрөл</InputLabel>
              <Select
                value={filters.type || ''}
                label="Төрөл"
                onChange={(e) => handleFilterChange('type', e.target.value)}
              >
                <MenuItem value="">Бүгд</MenuItem>
                <MenuItem value="Улсын">Улсын</MenuItem>
                <MenuItem value="Хувийн">Хувийн</MenuItem>
                <MenuItem value="Хамтарсан">Хамтарсан</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Хот"
              value={filters.city || ''}
              onChange={(e) => handleFilterChange('city', e.target.value)}
              placeholder="Улаанбаатар"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<FilterList />}
              onClick={clearFilters}
            >
              Цэвэрлэх
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Results */}
      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {data?.pagination.totalItems} сургууль олдлоо
          </Typography>

          <Grid container spacing={3}>
            {data?.universities.map((university) => (
              <Grid item xs={12} sm={6} md={4} key={university._id}>
                <Card
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4,
                    },
                  }}
                  onClick={() => navigate(`/universities/${university._id}`)}
                >
                  <CardMedia
                    component="img"
                    height="200"
                    image="/api/placeholder/400/200"
                    alt={university.name}
                  />
                  <CardContent>
                    <Typography variant="h6" gutterBottom noWrap>
                      {university.name}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationOn fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                        {university.location.city}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <School fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                        {university.programs?.length || 0} мэргэжил
                      </Typography>
                    </Box>

                    <Chip
                      label={university.type}
                      size="small"
                      color={university.type === 'Улсын' ? 'primary' : 'secondary'}
                      sx={{ mb: 2 }}
                    />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {university.description}
                    </Typography>

                    <Button
                      variant="outlined"
                      fullWidth
                      sx={{ mt: 2 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/universities/${university._id}`);
                      }}
                    >
                      Дэлгэрэнгүй
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {data && data.pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={data.pagination.totalPages}
                page={data.pagination.currentPage}
                onChange={handlePageChange}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default UniversitiesPage;
