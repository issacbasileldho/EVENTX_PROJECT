
import { toast } from "@/hooks/use-toast";
import { LoginCredentials, RegisterCredentials, User } from "@/types/user";

// Mock user data
const mockUsers = [
  {
    id: "1",
    name: "Demo User",
    email: "demo@example.com",
    password: "password123",
    createdAt: new Date().toISOString(),
  },
];

// Initialize users from localStorage or use mock data
const initializeUsers = () => {
  const storedUsers = localStorage.getItem("users");
  if (storedUsers) {
    return JSON.parse(storedUsers);
  }
  localStorage.setItem("users", JSON.stringify(mockUsers));
  return mockUsers;
};

// Get current user from localStorage
export const getCurrentUser = (): User | null => {
  const userJson = localStorage.getItem("currentUser");
  if (!userJson) return null;
  
  try {
    return JSON.parse(userJson);
  } catch (error) {
    console.error("Error parsing user data:", error);
    return null;
  }
};

// Register a new user
export const register = async (credentials: RegisterCredentials): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const users = initializeUsers();
        
        // Check if email already exists
        if (users.find((u: any) => u.email === credentials.email)) {
          reject(new Error("Email already in use"));
          return;
        }
        
        // Check if passwords match
        if (credentials.password !== credentials.passwordConfirm) {
          reject(new Error("Passwords don't match"));
          return;
        }
        
        // Create new user
        const newUser: User & { password: string } = {
          id: Date.now().toString(),
          name: credentials.name,
          email: credentials.email,
          password: credentials.password, // In a real app, this would be hashed
          createdAt: new Date().toISOString(),
        };
        
        // Add user to "database"
        const updatedUsers = [...users, newUser];
        localStorage.setItem("users", JSON.stringify(updatedUsers));
        
        // Create user object without password for return
        const { password, ...userWithoutPassword } = newUser;
        
        // Set as current user
        localStorage.setItem("currentUser", JSON.stringify(userWithoutPassword));
        
        toast({
          title: "Registration successful",
          description: `Welcome, ${newUser.name}!`,
        });
        
        resolve(userWithoutPassword);
      } catch (error) {
        reject(error);
      }
    }, 800);
  });
};

// Login user
export const login = async (credentials: LoginCredentials): Promise<User> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const users = initializeUsers();
        
        // Find user by email
        const user = users.find((u: any) => u.email === credentials.email);
        
        if (!user) {
          reject(new Error("User not found"));
          return;
        }
        
        // Check password
        if (user.password !== credentials.password) {
          reject(new Error("Incorrect password"));
          return;
        }
        
        // Create user object without password for return
        const { password, ...userWithoutPassword } = user;
        
        // Set as current user
        localStorage.setItem("currentUser", JSON.stringify(userWithoutPassword));
        
        toast({
          title: "Login successful",
          description: `Welcome back, ${user.name}!`,
        });
        
        resolve(userWithoutPassword);
      } catch (error) {
        reject(error);
      }
    }, 800);
  });
};

// Logout user
export const logout = async (): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      localStorage.removeItem("currentUser");
      
      toast({
        title: "Logged out",
        description: "You have been logged out successfully",
      });
      
      resolve();
    }, 300);
  });
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!getCurrentUser();
};
