<?php
/** @var \App\Model\Comment $comment */
/** @var \App\Service\Router $router */

$title = 'Edit Comment';
$bodyClass = 'edit';

ob_start(); ?>
    <h1>Edit Comment</h1>

    <form action="<?= $router->generatePath('comment-edit', ['id' => $comment->getId()]) ?>" method="post">
        <div class="form-group">
            <label for="comment-author">Author</label>
            <input type="text" id="comment-author" name="comment[author]" value="<?= htmlspecialchars($comment->getAuthor() ?? '') ?>">
        </div>
        <div class="form-group">
            <label for="comment-content">Content</label>
            <textarea id="comment-content" name="comment[content]" rows="5"><?= htmlspecialchars($comment->getContent() ?? '') ?></textarea>
        </div>
        <div class="form-group">
            <button type="submit">Save Changes</button>
        </div>
    </form>

    <a href="<?= $router->generatePath('post-show', ['postId' => $comment->getPostId()]) ?>">Back to Post</a>

<?php $main = ob_get_clean();

include __DIR__ . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'base.html.php';