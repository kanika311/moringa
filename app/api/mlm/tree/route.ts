import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import {
  getDirectChildren,
  getDownlineList,
  getSubtreePrefix,
} from '@/lib/services/mlm/tree.service';
import { User } from '@/models/User';

export const GET = apiHandler({ auth: 'user' }, async ({ req, user }) => {
  const me = await User.findById(user!.id).lean();
  if (!me) throw new AppError('User not found', 404);

  const sp = req.nextUrl.searchParams;
  const mode = sp.get('mode') || 'children';

  if (mode === 'table') {
    const level = Number(sp.get('level') || 0) || undefined;
    const page = Number(sp.get('page') || 1) || 1;
    const limit = Number(sp.get('limit') || 20) || 20;
    const search = sp.get('q') || undefined;
    const result = await getDownlineList(me, {
      relativeLevel: level,
      page,
      limit,
      search,
    });
    return apiSuccess(result);
  }

  const parentId = sp.get('parentId') || me._id.toString();

  // Security: ensure requested parentId is either me or inside my subtree
  if (parentId !== me._id.toString()) {
    const target = await User.findById(parentId).lean();
    const myPrefix = getSubtreePrefix(me);
    if (
      !target ||
      (!target.path.startsWith(`${myPrefix}/`) && target.path !== myPrefix)
    ) {
      throw new AppError('Access denied to outside subtree node', 403);
    }
  }

  const children = await getDirectChildren(parentId, me.level);
  return apiSuccess({ children });
});
