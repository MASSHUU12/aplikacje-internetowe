<?php
namespace App\Model;

use App\Service\Config;
use DateTime;

class Comment
{
    private ?int $id = null;
    private ?int $postId = null;
    private ?string $author = null;
    private ?string $content = null;
    private ?DateTime $createdAt = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function setId(?int $id): self
    {
        $this->id = $id;
        return $this;
    }

    public function getPostId(): ?int
    {
        return $this->postId;
    }

    public function setPostId(?int $postId): self
    {
        $this->postId = $postId;
        return $this;
    }

    public function getAuthor(): ?string
    {
        return $this->author;
    }

    public function setAuthor(?string $author): self
    {
        $this->author = $author;
        return $this;
    }

    public function getContent(): ?string
    {
        return $this->content;
    }

    public function setContent(?string $content): self
    {
        $this->content = $content;
        return $this;
    }

    public function getCreatedAt(): ?DateTime
    {
        return $this->createdAt;
    }

    public function setCreatedAt(string|DateTime|null $createdAt): self
    {
        if (is_string($createdAt)) {
            $this->createdAt = new DateTime($createdAt);
        } elseif ($createdAt instanceof DateTime) {
            $this->createdAt = $createdAt;
        } else {
            $this->createdAt = null;
        }
        return $this;
    }

    public static function fromArray(array $data): self
    {
        $comment = new self();
        $comment->fill($data);
        return $comment;
    }

    public function fill(array $data): self
    {
        if (isset($data['id']) && !$this->getId()) {
            $this->setId($data['id']);
        }
        if (isset($data['post_id'])) {
            $this->setPostId($data['post_id']);
        }
        if (isset($data['author'])) {
            $this->setAuthor($data['author']);
        }
        if (isset($data['content'])) {
            $this->setContent($data['content']);
        }
        if (isset($data['created_at'])) {
            $this->setCreatedAt($data['created_at']);
        }
        return $this;
    }

    /**
     * @return Comment[]
     */
    public static function findAllByPostId(int $postId): array
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = 'SELECT * FROM comment WHERE post_id = :post_id ORDER BY created_at DESC';
        $statement = $pdo->prepare($sql);
        $statement->execute(['post_id' => $postId]);

        $comments = [];
        $commentsArray = $statement->fetchAll(\PDO::FETCH_ASSOC);
        foreach ($commentsArray as $commentArray) {
            $comments[] = self::fromArray($commentArray);
        }
        return $comments;
    }

    public static function find(int $id): ?self
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = 'SELECT * FROM comment WHERE id = :id';
        $statement = $pdo->prepare($sql);
        $statement->execute(['id' => $id]);

        $commentArray = $statement->fetch(\PDO::FETCH_ASSOC);
        if (!$commentArray) {
            return null;
        }
        return self::fromArray($commentArray);
    }

    public function save(): void
    {
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        if (!$this->getId()) {
            $this->createdAt = new DateTime();
            $sql = "INSERT INTO comment (post_id, author, content, created_at) VALUES (:post_id, :author, :content, :created_at)";
            $statement = $pdo->prepare($sql);
            $statement->execute([
                'post_id' => $this->getPostId(),
                'author' => $this->getAuthor(),
                'content' => $this->getContent(),
                'created_at' => $this->getCreatedAt()->format('Y-m-d H:i:s'),
            ]);
            $this->setId($pdo->lastInsertId());
        } else {
            $sql = "UPDATE comment SET author = :author, content = :content WHERE id = :id";
            $statement = $pdo->prepare($sql);
            $statement->execute([
                'author' => $this->getAuthor(),
                'content' => $this->getContent(),
                'id' => $this->getId(),
            ]);
        }
    }

    public function delete(): void
    {
        if (!$this->getId()) {
            return;
        }
        $pdo = new \PDO(Config::get('db_dsn'), Config::get('db_user'), Config::get('db_pass'));
        $sql = "DELETE FROM comment WHERE id = :id";
        $statement = $pdo->prepare($sql);
        $statement->execute(['id' => $this->getId()]);
        $this->id = null;
    }
}