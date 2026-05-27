import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../services/api_service";

const initialState = {
  topHierarchy: [],
  reportees: [],
  departmentEmployees: [],
  employeeData: null,
  employeeDataByEmail: null,
  loading: false,
  error: null,
};

export const fetchEmployeesByDepartment = createAsyncThunk(
  "fetchEmployeesByDepartment",
  async (departmentName, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `api/Employee/GetEmployeesByDepartment`,
        {
          params: { departmentName },
          paramsSerializer: (params) => {
            const searchParams = new URLSearchParams();
            params.departmentName.forEach((name) =>
              searchParams.append("departmentName", name)
            );
            return searchParams.toString();
          },
        }
      );

      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue("Failed to fetch employees by department");
    }
  }
);

export const fetchEmployeeDetails = createAsyncThunk(
  "fetchEmployeeDetails",
  async (azureId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `api/Employee/GetEmployeeDesignationByAzureAdId`,
        {
          params: { azureId },
        }
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue("Failed to fetch employee designation");
    }
  }
);

export const fetchEmployeeDetailsByEmail = createAsyncThunk(
  "fetchEmployeeDetailsByEmail",
  async (azureId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        `api/Employee/GetEmployeeDesignationByAzureAdId`,
        {
          params: { azureId },
        }
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue("Failed to fetch employee designation");
    }
  }
);

export const fetchEmployeeHierarchy = createAsyncThunk(
  "fetchEmployeeHierarchy",
  async (AzureId, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(
        `api/Employee/GetEmployeeHierarchyOutlook`,
        {},
        {
          params: { AzureId },
        }
      );
      const parsedData = JSON.parse(response.data.data);
      return parsedData;
    } catch (error) {
      return rejectWithValue("Failed to fetch employee hierarchy");
    }
  }
);

const employeesSlice = createSlice({
  name: "employees",
  initialState,
  reducers: {
    clearEmployeeDetails: (state) => {
      state.employeeData = null;
    },
    clearEmployeeDetailsByEmail: (state) => {
      state.employeeDataByEmail = null;
    },
    clearEmployeeHierarchy: (state) => {
      state.topHierarchy = [];
      state.reportees = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchEmployeeHierarchy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeHierarchy.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.statusCode === 500) {
          state.error = "Server error. Please try again later.";
          return;
        }
        const { topHierarchy = [], reportees = [] } = action.payload.data;
        state.topHierarchy =
          topHierarchy &&
          topHierarchy.map((employee) => ({
            id: employee.azureId,
            fullName: `${employee.firstName} ${employee.lastName}`,
            email: employee.email,
            phone: employee.phone,
            designation: employee.designation,
          }));
        state.reportees =
          reportees &&
          reportees.map((employee) => ({
            id: employee.azureId,
            fullName: `${employee.firstName} ${employee.lastName}`,
            email: employee.email,
            phone: employee.phone,
            designation: employee.designation,
          }));
      })
      .addCase(fetchEmployeeHierarchy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(fetchEmployeesByDepartment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeesByDepartment.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload?.statusCode === 500) {
          state.error = "Server error. Please try again later.";
          return;
        }
        state.departmentEmployees = action.payload.data.map((employee) => ({
          id: employee.id,
          name: `${employee.firstName} ${employee.lastName}`,
          email: employee.email,
          phone: employee.phone,
          dateOfBirth: employee.dateOfBirth,
          dateOfJoining: employee.dateOfJoining,
          address: employee.address,
          isActive: employee.isActive,
          salary: employee.salary,
          gender: employee.gender,
          level: employee.level,
        }));
      })
      .addCase(fetchEmployeesByDepartment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(fetchEmployeeDetails.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.employeeData = action.payload?.data;
      })
      .addCase(fetchEmployeeDetails.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
    builder
      .addCase(fetchEmployeeDetailsByEmail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEmployeeDetailsByEmail.fulfilled, (state, action) => {
        state.loading = false;
        state.employeeDataByEmail = action.payload?.data;
      })
      .addCase(fetchEmployeeDetailsByEmail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearEmployeeDetails,
  clearEmployeeHierarchy,
  clearEmployeeDetailsByEmail,
} = employeesSlice.actions;

export default employeesSlice.reducer;
