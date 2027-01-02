import { nextTick } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { authSession } from '@/lib/authSession';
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
      beforeEnter: authSession.routeGuard,
      meta: { title: 'Profile' },
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      component: () => import('@/views/Admin/AdminDashboardView.vue'),
      beforeEnter: authSession.routeGuard,
      meta: { requiresAdmin: true, title: 'Admin Dashboard' },
    },
    {
      path: '/courses',
      children: [
        {
          path: '',
          name: 'courses-index',
          component: () => import('@/views/Courses/CoursesIndexView.vue'),
          beforeEnter: authSession.routeGuard,
          meta: { title: 'Golf Courses' },
        },
        {
          path: 'new',
          name: 'create-course',
          component: () => import('@/views/Courses/CreateCourseView.vue'),
          beforeEnter: authSession.routeGuard,
          meta: { requiresAdmin: true, title: 'Create Course' },
        },
        {
          path: ':courseId',
          name: 'course-overview',
          component: () => import('@/views/Courses/CourseOverviewView.vue'),
          props: true,
          beforeEnter: authSession.routeGuard,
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
          beforeEnter: authSession.routeGuard,
          meta: { title: 'Groups' },
        },
        {
          path: 'create',
          name: 'create-group',
          component: () => import('@/views/Groups/CreateGroupView.vue'),
          beforeEnter: authSession.routeGuard,
          meta: { title: 'Create Group' },
        },
        {
          path: ':groupId',
          name: 'group-detail',
          component: () => import('@/views/Groups/GroupDetailView.vue'),
          props: true,
          beforeEnter: authSession.routeGuard,
          meta: { title: 'Group Details' },
        },
        {
          path: ':groupId/reports/year/:year',
          name: 'group-year-report',
          component: () => import('@/views/Groups/GroupYearEndReport.vue'),
          props: true,
          beforeEnter: authSession.routeGuard,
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
          beforeEnter: authSession.routeGuard,
          meta: { title: 'Start New Round' },
        },
        {
          path: ':roundId/overview',
          name: 'round-overview',
          component: () => import('@/views/Rounds/RoundOverviewView.vue'),
          props: true,
          beforeEnter: authSession.routeGuard,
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

type ViewTransitionDoc = Document & {
  startViewTransition?: (updateCallback: () => void | Promise<void>) => { finished: Promise<void> };
};

function focusMainContent() {
  const main = document.getElementById('main-content');
  if (main) {
    main.focus({ preventScroll: true });
  }
}

router.afterEach((to, from) => {
  const pageTitle = typeof to.meta.title === 'string' ? to.meta.title : '';
  document.title = pageTitle ? `${pageTitle} | TeeTimeTally` : 'TeeTimeTally';

  if (from.matched.length === 0 || to.path === from.path) return;

  const doc = document as ViewTransitionDoc;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (typeof doc.startViewTransition === 'function' && !prefersReducedMotion) {
    doc.startViewTransition(() => nextTick()).finished.finally(focusMainContent);
  } else {
    void nextTick().then(focusMainContent);
  }
});

export default router;
