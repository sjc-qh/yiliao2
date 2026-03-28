const API_BASE_URL = 'http://localhost:3001/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface User {
  id: number;
  account: string;
  user_name: string;
  role: string;
}

export interface LoginResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface TrainingCategory {
  id: number;
  name: string;
  parent_id: number | null;
  count: number;
}

export interface TrainingVideo {
  id: number;
  title: string;
  cover_url: string;
  video_url: string;
  description: string;
  duration_seconds: number;
  duration: string;
  categories?: { id: number; name: string }[];
}

export interface TodayPlanItem {
  id: string;
  title: string;
  duration: string;
  order: number;
  completed: boolean;
  current: boolean;
}

export interface TodayPlan {
  date: string;
  totalDuration: string;
  completedCount: number;
  totalCount: number;
  progress: number;
  trainingList: TodayPlanItem[];
}

export interface TrainingRecord {
  id: number;
  title: string;
  date: string;
  duration: string;
  completed: boolean;
}

class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem('token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const token = this.getToken();
    
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '请求失败');
      }

      return data;
    } catch (error) {
      console.error('API请求错误:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '未知错误',
      };
    }
  }

  async login(account: string, password: string): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ account, password }),
    });
  }

  async register(account: string, password: string, user_name: string, role: string): Promise<ApiResponse<{ user: User }>> {
    return this.request<{ user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ account, password, user_name, role }),
    });
  }

  async getTrainingCategories(): Promise<ApiResponse<TrainingCategory[]>> {
    return this.request<TrainingCategory[]>('/training/categories');
  }

  async getTrainingVideos(category_id?: number, page: number = 1, limit: number = 20): Promise<ApiResponse<TrainingVideo[]>> {
    const params = new URLSearchParams();
    if (category_id) params.append('category_id', category_id.toString());
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    return this.request<TrainingVideo[]>(`/training/videos?${params.toString()}`);
  }

  async getVideoDetail(id: number): Promise<ApiResponse<TrainingVideo>> {
    return this.request<TrainingVideo>(`/training/videos/${id}`);
  }

  async getTodayPlan(): Promise<ApiResponse<TodayPlan>> {
    return this.request<TodayPlan>('/training/today-plan');
  }

  async getTrainingRecords(days: number = 7): Promise<ApiResponse<TrainingRecord[]>> {
    return this.request<TrainingRecord[]>(`/training/training-records?days=${days}`);
  }

  async createTrainingRecord(data: {
    video_id: number;
    daily_plan_id?: number;
    daily_plan_item_id?: number;
    start_time: string;
    end_time?: string;
    actual_duration_seconds: number;
    completed: boolean;
    source: string;
  }): Promise<ApiResponse<{ id: number }>> {
    return this.request<{ id: number }>('/training/training-records', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiService();
