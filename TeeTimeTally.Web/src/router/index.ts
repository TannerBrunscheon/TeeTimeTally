import { createRouter, createWebHistory } from 'vue-router';
import { authGuard } from '@auth0/auth0-vue';
import HomeView from '@/views/HomeView.vue';
import { useCurrentUserStore } from '@/stores/currentUser';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Home' },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      beforeEnter: authGuard,
      meta: { title: 'Profile' },
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/Admin/AdminDashboardView.vue'),
      beforeEnter: authGuard,
      meta: { requiresAdmin: true, title: 'Admin Dashboard' },
    },
    {
      path: '/courses',
      children: [
        {
          path: '',
          name: 'courses-index',
          component: () => import('@/views/Courses/CoursesIndexView.vue'),
          beforeEnter: authGuard,
          meta: { title: 'Golf Courses' },
        },
        {
          path: 'new',
          name: 'create-course',
          component: () => import('@/views/Courses/CreateCourseView.vue'),
          beforeEnter: authGuard,
          meta: { requiresAdmin: true, title: 'Create Course' },
        },
        {
          path: ':courseId',
          name: 'course-overview',
          component: () => import('@/views/Courses/CourseOverviewView.vue'),
          props: true,
          beforeEnter: authGuard,
          meta: { title: 'Course Details' },
        },
      ],
    },
    {
      path: '/groups',
      children: [
        {
          path: '',
          name: 'groups-index',
          component: () => import('@/views/Groups/GroupsIndexView.vue'),
          beforeEnter: authGuard,
          meta: { title: 'Groups' },
        },
        {
          path: 'create',
          name: 'create-group',
          component: () => import('@/views/Groups/CreateGroupView.vue'),
          beforeEnter: authGuard,
          meta: { title: 'Create Group' },
        },
        {
          path: ':groupId',
          name: 'group-detail',
          component: () => import('@/views/Groups/GroupDetailView.vue'),
          props: true,
          beforeEnter: authGuard,
          meta: { title: 'Group Details' },
        },
        {
          path: ':groupId/reports/year/:year',
          name: 'group-year-report',
          component: () => import('@/views/Groups/GroupYearEndReport.vue'),
          props: true,
          beforeEnter: authGuard,
          meta: { title: 'Year-End Report' },
        },
      ],
    },
    {
      path: '/rounds',
      children: [
        {
          path: 'new',
          name: 'create-round',
          component: () => import('@/views/Rounds/CreateRoundView.vue'),
          beforeEnter: authGuard,
          meta: { title: 'Start New Round' },
        },
        {
          path: ':roundId/overview',
          name: 'round-overview',
          component: () => import('@/views/Rounds/RoundOverviewView.vue'),
          props: true,
          beforeEnter: authGuard,
          meta: { title: 'Round Scorecard' },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: { name: 'home' },
    },
  ],
});

router.beforeResolve(async (to) => {
  if (to.meta.requiresAdmin) {
    const currentUser = useCurrentUserStore();
    await currentUser.loadProfile();
    if (!currentUser.isAdmin) {
      return { name: 'home' };
    }
  }
  return true;
});

router.afterEach((to) => {
  const pageTitle = typeof to.meta.title === 'string' ? to.meta.title : '';
  document.title = pageTitle ? `${pageTitle} | TeeTimeTally` : 'TeeTimeTally';
});

export default router;
