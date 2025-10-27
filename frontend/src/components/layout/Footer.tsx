import React from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Link,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Facebook,
  Twitter,
  Instagram,
  Email,
  Phone,
  LocationOn,
} from '@mui/icons-material';

const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: 'primary.main',
        color: 'white',
        py: 4,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom>
              Сургуулийн мэдээлэл
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Их дээд сургуулиудын элсэгчидэд зориулсан мэдээллийн нэгдсэн систем.
              Бүх сургуулийн мэдээлэл, мэргэжлүүд, элсэлтийн шаардлага зэргийг нэг дороос олж мэдэх боломжтой.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton color="inherit" size="small">
                <Facebook />
              </IconButton>
              <IconButton color="inherit" size="small">
                <Twitter />
              </IconButton>
              <IconButton color="inherit" size="small">
                <Instagram />
              </IconButton>
            </Box>
          </Grid>

          <Grid item xs={12} md={2}>
            <Typography variant="h6" gutterBottom>
              Холбоос
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link href="/universities" color="inherit" underline="hover">
                Сургуулиуд
              </Link>
              <Link href="/programs" color="inherit" underline="hover">
                Мэргэжлүүд
              </Link>
              <Link href="/about" color="inherit" underline="hover">
                Бидний тухай
              </Link>
              <Link href="/contact" color="inherit" underline="hover">
                Холбоо барих
              </Link>
            </Box>
          </Grid>

          <Grid item xs={12} md={3}>
            <Typography variant="h6" gutterBottom>
              Тусламж
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Link href="/help" color="inherit" underline="hover">
                Тусламж
              </Link>
              <Link href="/faq" color="inherit" underline="hover">
                Түгээмэл асуулт
              </Link>
              <Link href="/guide" color="inherit" underline="hover">
                Хэрэглэх заавар
              </Link>
              <Link href="/support" color="inherit" underline="hover">
                Дэмжлэг
              </Link>
            </Box>
          </Grid>

          <Grid item xs={12} md={3}>
            <Typography variant="h6" gutterBottom>
              Холбоо барих
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <LocationOn fontSize="small" />
                <Typography variant="body2">
                  Улаанбаатар хот, Монгол улс
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Phone fontSize="small" />
                <Typography variant="body2">
                  +976 11 123456
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Email fontSize="small" />
                <Typography variant="body2">
                  info@university-info.mn
                </Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3, backgroundColor: 'rgba(255,255,255,0.2)' }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2">
            © 2024 Сургуулийн мэдээлэл. Бүх эрх хуулиар хамгаалагдсан.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Link href="/privacy" color="inherit" underline="hover" variant="body2">
              Нууцлалын бодлого
            </Link>
            <Link href="/terms" color="inherit" underline="hover" variant="body2">
              Үйлчилгээний нөхцөл
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
