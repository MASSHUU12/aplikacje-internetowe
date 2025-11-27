<?php

/** @var \App\Model\Post $post */
/** @var \App\Model\Comment[] $comments */
/** @var \App\Service\Router $router */

$title = "{$post->getSubject()} ({$post->getId()})";
$bodyClass = 'show';

ob_start(); ?>
    <h1><?= $post->getSubject() ?></h1>
    <article>
        <?= $post->getContent();?>
    </article>

    <ul class="action-list">
        <li> <a href="<?= $router->generatePath('post-index') ?>">Back to list</a></li>
        <li><a href="<?= $router->generatePath('post-edit', ['id'=> $post->getId()]) ?>">Edit</a></li>
    </ul>

    <section class="comments">
        <h2>Comments (<?= count($comments) ?>)</h2>

        <div class="comment-list">
            <?php foreach ($comments as $comment): ?>
                <div class="comment">
                    <p><strong><?= htmlspecialchars($comment->getAuthor()) ?></strong> said:</p>
                    <blockquote><?= nl2br(htmlspecialchars($comment->getContent())) ?></blockquote>
                    <small>at <?= $comment->getCreatedAt()->format('Y-m-d H:i') ?></small>
                    <ul class="action-list">
                        <li><a href="<?= $router->generatePath('comment-edit', ['id' => $comment->getId()]) ?>">Edit</a></li>
                        <li><a href="<?= $router->generatePath('comment-delete', ['id' => $comment->getId()]) ?>" onclick="return confirm('Are you sure you want to delete this comment?');">Delete</a></li>
                    </ul>
                </div>
            <?php endforeach; ?>
        </div>

        <hr>

        <h3>Add a comment</h3>
        <form action="<?= $router->generatePath('comment-create', ['postId' => $post->getId()]) ?>" method="post">
            <div class="form-group">
                <label for="comment-author">Your name</label>
                <input type="text" id="comment-author" name="comment[author]" required>
            </div>
            <div class="form-group">
                <label for="comment-content">Comment</label>
                <textarea id="comment-content" name="comment[content]" rows="4" required></textarea>
            </div>
            <div class="form-group">
                <button type="submit">Submit</button>
            </div>
        </form>
    </section>
<?php $main = ob_get_clean();

include __DIR__ . DIRECTORY_SEPARATOR . '..' . DIRECTORY_SEPARATOR . 'base.html.php';
