import React, { useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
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
  IconButton,
} from '@mui/material';
import {
  Search,
  School,
  FilterList,
  Favorite,
  FavoriteBorder,
} from '@mui/icons-material';
import { useQuery } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { programsAPI } from '../services/api';
import { ProgramFilters } from '../types';
import { useAuth } from '../contexts/AuthContext';

const ProgramsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [filters, setFilters] = useState<ProgramFilters>({
    page: 1,
    limit: 12,
  });

  const { data, isLoading, error } = useQuery(
    ['programs', filters],
    () => programsAPI.getAll(filters),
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

  const handleFavoriteToggle = async (programId: string, isFavorite: boolean) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      if (isFavorite) {
        await programsAPI.removeFromFavorites(programId);
      } else {
        await programsAPI.addToFavorites(programId);
      }
      // Refetch data to update favorites
      window.location.reload();
    } catch (error) {
      console.error('Favorite toggle error:', error);
    }
  };

  if (error) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">
          Мэргэжлүүдийг авахад алдаа гарлаа. Дахин оролдоно уу.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Мэргэжлүүд
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Бүх сургуулийн мэргэжлүүдийн бүрэн мэдээлэл
      </Typography>

      {/* Search and Filters */}
      <Box sx={{ mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Мэргэжлийн нэрээр хайх..."
              value={filters.search || ''}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Зэрэг</InputLabel>
              <Select
                value={filters.degree || ''}
                label="Зэрэг"
                onChange={(e) => handleFilterChange('degree', e.target.value)}
              >
                <MenuItem value="">Бүгд</MenuItem>
                <MenuItem value="Бакалавр">Бакалавр</MenuItem>
                <MenuItem value="Магистр">Магистр</MenuItem>
                <MenuItem value="Доктор">Доктор</MenuItem>
                <MenuItem value="Диплом">Диплом</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Хэл</InputLabel>
              <Select
                value={filters.language || ''}
                label="Хэл"
                onChange={(e) => handleFilterChange('language', e.target.value)}
              >
                <MenuItem value="">Бүгд</MenuItem>
                <MenuItem value="Монгол">Монгол</MenuItem>
                <MenuItem value="Англи">Англи</MenuItem>
                <MenuItem value="Орос">Орос</MenuItem>
                <MenuItem value="Хятад">Хятад</MenuItem>
                <MenuItem value="Холимог">Холимог</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Факультет"
              value={filters.faculty || ''}
              onChange={(e) => handleFilterChange('faculty', e.target.value)}
              placeholder="Инженерийн"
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
            {data?.pagination.totalItems} мэргэжил олдлоо
          </Typography>

          <Grid container spacing={3}>
            {data?.programs.map((program) => {
              const isFavorite = user?.favorites?.includes(program._id) || false;
              const university = typeof program.university === 'object' ? program.university : null;

              return (
                <Grid item xs={12} sm={6} md={4} key={program._id}>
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
                    onClick={() => navigate(`/programs/${program._id}`)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography variant="h6" gutterBottom noWrap sx={{ flexGrow: 1 }}>
                          {program.name}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFavoriteToggle(program._id, isFavorite);
                          }}
                        >
                          {isFavorite ? <Favorite color="error" /> : <FavoriteBorder />}
                        </IconButton>
                      </Box>

                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {university?.name || 'Сургууль'}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                        <Chip label={program.degree} size="small" />
                        <Chip label={`${program.duration} жил`} size="small" variant="outlined" />
                        <Chip label={program.language} size="small" variant="outlined" />
                      </Box>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          mb: 2,
                        }}
                      >
                        {program.description}
                      </Typography>

                      {program.tuition.domestic && (
                        <Typography variant="body2" color="primary" fontWeight="bold" sx={{ mb: 1 }}>
                          {program.tuition.domestic.toLocaleString()} {program.tuition.currency}
                        </Typography>
                      )}

                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/programs/${program._id}`);
                        }}
                      >
                        Дэлгэрэнгүй
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              );
            })}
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

export default ProgramsPage;
