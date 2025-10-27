export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: 'Эрэгтэй' | 'Эмэгтэй' | 'Бусад';
  role: 'student' | 'admin' | 'university_admin';
  profile?: {
    bio?: string;
    avatar?: string;
    interests?: string[];
    location?: {
      city?: string;
      province?: string;
    };
  };
  education?: {
    currentLevel?: '12-р анги' | 'Төгсөгч' | 'Бакалавр' | 'Магистр' | 'Доктор';
    gpa?: number;
    school?: string;
    graduationYear?: number;
  };
  applications?: Application[];
  favorites?: string[];
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface University {
  _id: string;
  name: string;
  nameEn?: string;
  type: 'Улсын' | 'Хувийн' | 'Хамтарсан';
  location: {
    city: string;
    district?: string;
    address?: string;
  };
  contact: {
    phone?: string;
    email?: string;
    website?: string;
  };
  description?: string;
  establishedYear?: number;
  accreditation?: 'Байгаа' | 'Байхгүй' | 'Хүлээгдэж буй';
  ranking?: {
    national?: number;
    international?: number;
  };
  facilities?: string[];
  images?: Array<{
    url: string;
    caption?: string;
  }>;
  programs?: Program[];
  admissionRequirements?: {
    generalRequirements?: string[];
    documents?: string[];
    deadlines?: {
      application?: string;
      exam?: string;
      result?: string;
    };
  };
  statistics?: {
    totalStudents?: number;
    internationalStudents?: number;
    facultyCount?: number;
    graduationRate?: number;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Program {
  _id: string;
  name: string;
  nameEn?: string;
  code: string;
  university: University | string;
  faculty: string;
  degree: 'Бакалавр' | 'Магистр' | 'Доктор' | 'Диплом';
  duration: number;
  language: 'Монгол' | 'Англи' | 'Орос' | 'Хятад' | 'Холимог';
  description?: string;
  curriculum?: Array<{
    year: number;
    subjects: string[];
  }>;
  admissionRequirements: {
    minGPA?: number;
    subjects?: Array<{
      name: string;
      weight: number;
    }>;
    examRequired: boolean;
    interviewRequired: boolean;
  };
  tuition: {
    domestic?: number;
    international?: number;
    currency: string;
  };
  careerProspects?: string[];
  skills?: string[];
  prerequisites?: string[];
  capacity?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  _id: string;
  program: Program | string;
  university: University | string;
  status: 'draft' | 'submitted' | 'under_review' | 'accepted' | 'rejected';
  appliedAt: string;
  documents: Array<{
    name: string;
    url: string;
    uploadedAt: string;
  }>;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface SearchFilters {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  [key: string]: any;
}

export interface UniversityFilters extends SearchFilters {
  type?: 'Улсын' | 'Хувийн' | 'Хамтарсан';
  city?: string;
}

export interface ProgramFilters extends SearchFilters {
  university?: string;
  degree?: 'Бакалавр' | 'Магистр' | 'Доктор' | 'Диплом';
  faculty?: string;
  language?: 'Монгол' | 'Англи' | 'Орос' | 'Хятад' | 'Холимог';
}
