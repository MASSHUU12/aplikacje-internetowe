<?php
namespace App\Controller;

use App\Exception\NotFoundException;
use App\Model\Comment;
use App\Model\Post;
use App\Service\Router;
use App\Service\Templating;

class CommentController
{
    public function createAction(int $postId, ?array $requestData, Templating $templating, Router $router): ?string
    {
        $post = Post::find($postId);
        if (!$post) {
            throw new NotFoundException("Missing post with id $postId");
        }

        if ($requestData) {
            $comment = Comment::fromArray($requestData);
            $comment->setPostId($postId);
            // @todo Validation
            $comment->save();

            $path = $router->generatePath('post-show', ['postId' => $postId]);
            $router->redirect($path);
            return null;
        }

        $comment = new Comment();
        $html = $templating->render('comment/create.html.php', [
            'comment' => $comment,
            'postId' => $postId,
            'router' => $router,
        ]);
        return $html;
    }

    public function editAction(int $commentId, ?array $requestData, Templating $templating, Router $router): ?string
    {
        $comment = Comment::find($commentId);
        if (!$comment) {
            throw new NotFoundException("Missing comment with id $commentId");
        }

        if ($requestData) {
            $comment->fill($requestData);
            // @todo Validation
            $comment->save();

            $path = $router->generatePath('post-show', ['postId' => $comment->getPostId()]);
            $router->redirect($path);
            return null;
        }

        $html = $templating->render('comment/edit.html.php', [
            'comment' => $comment,
            'router' => $router,
        ]);
        return $html;
    }

    public function deleteAction(int $commentId, Router $router): ?string
    {
        $comment = Comment::find($commentId);
        if (!$comment) {
            throw new NotFoundException("Missing comment with id $commentId");
        }

        $postId = $comment->getPostId();
        $comment->delete();

        $path = $router->generatePath('post-show', ['postId' => $postId]);
        $router->redirect($path);
        return null;
    }
}