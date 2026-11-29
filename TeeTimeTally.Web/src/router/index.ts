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
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/Authentication/ProfileView.vue'),
      beforeEnter: authGuard,
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/Admin/AdminDashboardView.vue'),
      beforeEnter: authGuard,
      meta: { requiresAdmin: true },
    },
    {
      path: '/courses',
      children: [
        {
          path: '',
          name: 'courses-index',
          component: () => import('@/views/Courses/CoursesIndexView.vue'),
          beforeEnter: authGuard,
        },
        {
          path: 'new',
          name: 'create-course',
          component: () => import('@/views/Courses/CreateCourseView.vue'),
          beforeEnter: authGuard,
          meta: { requiresAdmin: true },
        },
        {
          path: ':courseId',
          name: 'course-overview',
          component: () => import('@/views/Courses/CourseOverviewView.vue'),
          props: true,
          beforeEnter: authGuard,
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
        },
        {
          path: 'create',
          name: 'create-group',
          component: () => import('@/views/Groups/CreateGroupView.vue'),
          beforeEnter: authGuard,
        },
        {
          path: ':groupId',
          name: 'group-detail',
          component: () => import('@/views/Groups/GroupDetailView.vue'),
          props: true,
          beforeEnter: authGuard,
        },
        {
          path: ':groupId/reports/year/:year',
          name: 'group-year-report',
          component: () => import('@/views/Groups/GroupYearEndReport.vue'),
          props: true,
          beforeEnter: authGuard,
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
        },
        {
          path: ':roundId/overview',
          name: 'round-overview',
          component: () => import('@/views/Rounds/RoundOverviewView.vue'),
          props: true,
          beforeEnter: authGuard,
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

export default router;
