// Mock API for Firebase hosting without Functions
export const ADMIN_CREDENTIALS = {
  phoneNumber: "01044444444",
  password: "123456"
};

// Extend Error to include status property
interface CustomError extends Error {
  status?: number;
}

export const mockApiHandler = async (endpoint: string, method: string, data?: any) => {
  console.log(`Mock API: ${method} ${endpoint}`, data);

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 200));

  switch (true) {
    case endpoint === '/api/admin/login' && method === 'POST': {
      const { phoneNumber, password } = data || {};
      
      console.log('Mock API: Admin login attempt', { phoneNumber, password });
      
      if (!phoneNumber || !password) {
        const error = new Error('رقم الهاتف وكلمة المرور مطلوبان');
        error.status = 400;
        throw error;
      }
      
      if (phoneNumber !== ADMIN_CREDENTIALS.phoneNumber || password !== ADMIN_CREDENTIALS.password) {
        const error = new Error('بيانات الدخول غير صحيحة');
        error.status = 401;
        throw error;
      }

      const adminData = {
        id: 1,
        name: "مدير النظام",
        phoneNumber: ADMIN_CREDENTIALS.phoneNumber,
        role: "super_admin"
      };

      // Store admin data in localStorage for session management
      const token = `admin_${adminData.id}_${Date.now()}`;
      localStorage.setItem('adminData', JSON.stringify(adminData));
      localStorage.setItem('adminToken', token);

      console.log('Mock API: Admin login successful');
      
      return {
        admin: adminData,
        message: "تم تسجيل الدخول بنجاح",
        token: token
      };
    }

    case endpoint === '/api/login' && method === 'POST': {
      const { phoneNumber, password } = data;
      
      if (!phoneNumber || !password) {
        throw new Error('رقم الهاتف وكلمة المرور مطلوبان');
      }

      const userData = {
        id: Date.now(),
        fullName: "مستخدم تجريبي",
        phoneNumber,
        address: "عنوان تجريبي"
      };

      localStorage.setItem('userData', JSON.stringify(userData));
      localStorage.setItem('authToken', `user_${userData.id}_${Date.now()}`);

      return {
        user: userData,
        message: "تم تسجيل الدخول بنجاح",
        token: localStorage.getItem('authToken')
      };
    }

    case endpoint === '/api/register' && method === 'POST': {
      const { fullName, phoneNumber, address, password } = data;
      
      if (!fullName || !phoneNumber || !address || !password) {
        throw new Error('جميع الحقول مطلوبة');
      }

      const userData = {
        id: Date.now(),
        fullName,
        phoneNumber,
        address,
        createdAt: new Date().toISOString()
      };

      localStorage.setItem('userData', JSON.stringify(userData));
      localStorage.setItem('authToken', `user_${userData.id}_${Date.now()}`);

      return {
        user: userData,
        message: "تم إنشاء الحساب بنجاح",
        token: localStorage.getItem('authToken')
      };
    }

    case endpoint === '/api/me' && method === 'GET': {
      const userData = localStorage.getItem('userData');
      const token = localStorage.getItem('authToken');
      
      if (!userData || !token) {
        throw new Error('Authentication required');
      }

      return JSON.parse(userData);
    }

    case endpoint === '/api/admin/me' && method === 'GET': {
      const adminData = localStorage.getItem('adminData');
      const token = localStorage.getItem('adminToken');
      
      if (!adminData || !token) {
        throw new Error('Admin authentication required');
      }

      return JSON.parse(adminData);
    }

    case endpoint === '/api/check-admin' && method === 'GET': {
      const adminToken = localStorage.getItem('adminToken');
      const adminData = localStorage.getItem('adminData');
      
      return {
        isAdmin: !!(adminToken && adminData)
      };
    }

    case endpoint === '/api/logout' && method === 'POST': {
      localStorage.removeItem('userData');
      localStorage.removeItem('authToken');
      localStorage.removeItem('adminData');
      localStorage.removeItem('adminToken');
      
      return {
        message: "تم تسجيل الخروج بنجاح"
      };
    }

    case endpoint === '/api/admin/dashboard/stats' && method === 'GET': {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin authentication required');
      }

      return {
        totalUsers: 0,
        totalBooks: 0,
        totalCategories: 0,
        totalOrders: 0,
        totalRevenue: 0,
        activeMemberships: 0,
        pendingOrders: 0,
        completedOrders: 0
      };
    }

    case endpoint === '/api/books' && method === 'GET': {
      return [];
    }

    case endpoint === '/api/categories' && method === 'GET': {
      return [];
    }

    case endpoint.startsWith('/api/admin/') && method === 'GET': {
      const adminToken = localStorage.getItem('adminToken');
      if (!adminToken) {
        throw new Error('Admin authentication required');
      }
      return [];
    }

    default:
      throw new Error(`Endpoint not found: ${method} ${endpoint}`);
  }
};