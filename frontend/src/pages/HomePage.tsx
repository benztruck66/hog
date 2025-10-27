import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  Paper,
  InputBase,
  IconButton,
  useTheme,
} from '@mui/material';
import {
  Search,
  School,
  Description,
  TrendingUp,
  LocationOn,
  People,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { universitiesAPI, programsAPI } from '../services/api';

const HomePage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();

  const { data: universitiesData } = useQuery(
    'featured-universities',
    () => universitiesAPI.getAll({ limit: 6 }),
    { select: (data) => data.data }
  );

  const { data: programsData } = useQuery(
    'featured-programs',
    () => programsAPI.getAll({ limit: 6 }),
    { select: (data) => data.data }
  );

  const stats = [
    { label: 'Сургууль', value: '50+', icon: <School /> },
    { label: 'Мэргэжил', value: '200+', icon: <Description /> },
    { label: 'Оюутан', value: '10,000+', icon: <People /> },
    { label: 'Амжилттай элсэгч', value: '95%', icon: <TrendingUp /> },
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          py: 8,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h2" gutterBottom fontWeight="bold">
            Сургуулийн мэдээлэл
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
            Их дээд сургуулиудын элсэгчидэд зориулсан мэдээллийн нэгдсэн систем
          </Typography>
          
          <Paper
            component="form"
            sx={{
              p: '2px 4px',
              display: 'flex',
              alignItems: 'center',
              maxWidth: 600,
              mx: 'auto',
              backgroundColor: 'white',
            }}
          >
            <InputBase
              sx={{ ml: 1, flex: 1 }}
              placeholder="Сургууль эсвэл мэргэжил хайх..."
              inputProps={{ 'aria-label': 'search' }}
            />
            <IconButton type="submit" sx={{ p: '10px' }} aria-label="search">
              <Search />
            </IconButton>
          </Paper>

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/universities')}
              sx={{ backgroundColor: 'white', color: 'primary.main', '&:hover': { backgroundColor: 'grey.100' } }}
            >
              Сургуулиуд харах
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/programs')}
              sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white', backgroundColor: 'rgba(255,255,255,0.1)' } }}
            >
              Мэргэжлүүд харах
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Stats Section */}
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={4}>
          {stats.map((stat, index) => (
            <Grid item xs={6} md={3} key={index}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <CardContent>
                  <Box sx={{ color: 'primary.main', mb: 1 }}>
                    {stat.icon}
                  </Box>
                  <Typography variant="h4" fontWeight="bold" color="primary">
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured Universities */}
      <Box sx={{ backgroundColor: 'grey.50', py: 6 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" textAlign="center" gutterBottom fontWeight="bold">
            Онцлох сургуулиуд
          </Typography>
          <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 4 }}>
            Монгол улсын шилдэг их дээд сургуулиуд
          </Typography>

          <Grid container spacing={3}>
            {universitiesData?.universities.map((university) => (
              <Grid item xs={12} md={6} lg={4} key={university._id}>
                <Card
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                    '&:hover': { transform: 'translateY(-4px)' },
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
                    <Typography variant="h6" gutterBottom>
                      {university.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <LocationOn fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                        {university.location.city}
                      </Typography>
                    </Box>
                    <Chip
                      label={university.type}
                      size="small"
                      color={university.type === 'Улсын' ? 'primary' : 'secondary'}
                      sx={{ mb: 2 }}
                    />
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {university.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ textAlign: 'center', mt: 4 }}>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/universities')}
            >
              Бүх сургуулиудыг харах
            </Button>
          </Box>
        </Container>
      </Box>

      {/* Featured Programs */}
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Typography variant="h4" textAlign="center" gutterBottom fontWeight="bold">
          Алдартай мэргэжлүүд
          </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary" sx={{ mb: 4 }}>
          Оюутнуудын дуртай мэргэжлүүд
        </Typography>

        <Grid container spacing={3}>
          {programsData?.programs.map((program) => (
            <Grid item xs={12} md={6} lg={4} key={program._id}>
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                  '&:hover': { transform: 'translateY(-4px)' },
                }}
                onClick={() => navigate(`/programs/${program._id}`)}
              >
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {program.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {typeof program.university === 'object' ? program.university.name : 'Сургууль'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                    <Chip label={program.degree} size="small" />
                    <Chip label={`${program.duration} жил`} size="small" variant="outlined" />
                  </Box>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {program.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/programs')}
          >
            Бүх мэргэжлүүдийг харах
          </Button>
        </Box>
      </Container>
    </Box>
  );
};

export default HomePage;
