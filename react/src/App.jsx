import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomeView from './views/HomeView/HomeView';
import LoginView from './views/LoginView/LoginView';
import LogoutView from './views/LogoutView';
import RegisterView from './views/RegisterView/RegisterView';
import UserProfileView from './views/UserProfileView/UserProfileView';
import MainNav from './components/MainNav/MainNav';
import ProtectedRoute from './components/ProtectedRoute';
import GroupListsView from './views/GroupListsView/GroupListsView';
import UserGroupsView from './views/UserGroupsView/UserGroupsView';
import SingleListView from './views/SingleListView/SingleListView';
import CreateGroupView from './views/CreateGroupView/CreateGroupView';
import JoinGroupView from './views/JoinGroupView/JoinGroupView';
import { AuthProvider } from './context/AuthContext';
import LeaveGroupView from './views/LeaveGroupView/LeaveGroupView';

export default function App() {

  return (
    <BrowserRouter>
    <AuthProvider> {/*can share logged-in user across app*/}
      <div id="app">
        <MainNav />
        <main id="main-content">
          <Routes>
            <Route path="/" element={<HomeView />} />
            <Route path="/login" element={<LoginView />} />
            <Route path="/logout" element={<LogoutView />} />
            <Route path="/register" element={<RegisterView />} />
            <Route path="/users/:userId/groups" element={<UserGroupsView />} /> {/*shows a user their groups*/}
            <Route path="/groups/:groupId/lists" element={<GroupListsView />} /> {/*shows the lists of a specific group*/}
            <Route path="/list/:listId" element={<SingleListView />} />
            <Route path="/groups/:groupId/lists/leave" element={<LeaveGroupView />} />
            <Route path="/userProfile" element={
                <ProtectedRoute>
                  <UserProfileView />
                </ProtectedRoute>
              }
            />
            <Route path="/group/create" element={<CreateGroupView />} /> {/*page for creating new groups*/}
            <Route path="/group/join" element={<JoinGroupView />} /> {/*page for joining groups*/}
          </Routes>
        </main>
      </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
