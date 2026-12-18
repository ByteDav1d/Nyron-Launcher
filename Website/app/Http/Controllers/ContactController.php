<?php

declare(strict_types=1);

namespace Nyron\Http\Controllers;

use Nyron\Core\RateLimiter;
use Nyron\Core\Request;
use Nyron\Core\Response;

/**
 * Contact form (PROMPT 16). Phase W1: sending is off. A valid message is not stored, not sent and not logged:
 * the page answers without a redirect, keeps the input, and offers the mail address, "copy message" and a
 * mailto link instead. Only the rate-limit counter (hashed key) is written.
 */
final class ContactController extends Controller
{
    public const TOPICS = ['launcher', 'bug', 'account', 'privacy', 'legal', 'press', 'other'];

    private const NAME_MAX = 80;
    private const EMAIL_MAX = 254;
    private const MESSAGE_MIN = 20;
    private const MESSAGE_MAX = 5000;
    private const RATE_MAX = 5;
    private const RATE_WINDOW = 900;
    /** A person needs a few seconds to fill in the form; faster posts are treated like a filled honeypot. */
    private const MIN_SECONDS = 3;
    private const SESSION_RENDERED = 'contact_rendered_at';

    public function show(Request $request): Response
    {
        $topic = $request->queryString($this->locale() === 'en' ? 'topic' : 'thema');

        return $this->page([
            'topic' => in_array($topic, self::TOPICS, true) ? $topic : 'launcher',
            'name' => '', 'email' => '', 'mc_name' => '', 'version' => '', 'message' => '',
        ], [], false);
    }

    public function submit(Request $request): Response
    {
        $input = [
            'topic' => $request->postString('topic'),
            'name' => self::clean($request->postString('name')),
            'email' => self::clean($request->postString('email')),
            'mc_name' => self::clean($request->postString('mc_name')),
            'version' => self::clean($request->postString('version')),
            'message' => trim((string) preg_replace('/[\x00-\x08\x0B-\x1F\x7F]/u', '', str_replace("\r\n", "\n", $request->postString('message')))),
        ];
        if (!in_array($input['topic'], self::TOPICS, true)) {
            $input['topic'] = 'other';
        }
        if (!in_array($input['topic'], ['bug', 'account'], true)) {
            $input['mc_name'] = '';
        }
        if ($input['topic'] !== 'bug') {
            $input['version'] = '';
        }

        $errors = $this->validate($input);
        if ($errors !== []) {
            return $this->page($input, $errors, false, 422);
        }

        // Every complete submission counts, filtered ones included, so automated senders hit the limit too.
        $limiter = RateLimiter::forStorage($this->ctx->config->storagePath());
        $wait = $limiter->hit('contact', $request->remoteAddr, self::RATE_MAX, self::RATE_WINDOW);
        if (random_int(1, 50) === 1) {
            $limiter->prune(86400);
        }
        if ($wait > 0) {
            $this->view->addToast('warning', 'contact.rate_title', 'contact.rate_text', ['minutes' => (int) ceil($wait / 60)]);

            return $this->page($input, [], false, 429)->withHeader('Retry-After', (string) $wait);
        }

        $rendered = $this->ctx->session->get(self::SESSION_RENDERED);
        $tooFast = !is_int($rendered) || time() - $rendered < self::MIN_SECONDS;
        if ($request->postString('website') !== '' || $tooFast) {
            // Looks automated. Same answer as for a person, nothing happens either way while sending is off.
            $this->ctx->logger->security('contact_filtered', ['reason' => $tooFast ? 'timing' : 'honeypot']);

            return $this->page($input, [], true);
        }

        return $this->page($input, [], true);
    }

    /**
     * @param array<string, string> $input
     * @param array<string, string> $errors field => message
     */
    private function page(array $input, array $errors, bool $notSent, int $status = 200): Response
    {
        $this->ctx->session->set(self::SESSION_RENDERED, time());
        if ($notSent) {
            $this->view->addToast('info', 'contact.off_title', 'contact.off_text_toast');
        }
        $to = $this->ctx->config->string('contact.to', 'contact@nyronclient.com');
        $topicLabel = $this->view->t('contact.topic.' . $input['topic']);

        return $this->render('pages/contact', [
            'page_title' => $this->view->t('contact.title'),
            'description' => $this->view->t('contact.meta_description'),
            'page_css' => 'contact',
            'input' => $input,
            'errors' => $errors,
            'not_sent' => $notSent,
            'to' => $to,
            'mailto' => 'mailto:' . $to . '?subject=' . rawurlencode('Nyron Client: ' . $topicLabel),
            'copy_text' => $notSent ? $this->composed($input, $topicLabel) : '',
            'security_contact' => $this->ctx->config->get('security.contact'),
            'limits' => ['name' => self::NAME_MAX, 'email' => self::EMAIL_MAX, 'message_min' => self::MESSAGE_MIN, 'message_max' => self::MESSAGE_MAX],
        ], $status);
    }

    /**
     * @param array<string, string> $input
     * @return array<string, string>
     */
    private function validate(array $input): array
    {
        $t = fn (string $key, array $params = []): string => $this->view->t($key, $params);
        $errors = [];
        if (mb_strlen($input['name']) > self::NAME_MAX) {
            $errors['name'] = $t('error.too_long', ['max' => self::NAME_MAX]);
        }
        if ($input['email'] === '') {
            $errors['email'] = $t('error.required');
        } elseif (mb_strlen($input['email']) > self::EMAIL_MAX || filter_var($input['email'], FILTER_VALIDATE_EMAIL) === false) {
            $errors['email'] = $t('error.email');
        }
        if ($input['mc_name'] !== '' && preg_match('/^[A-Za-z0-9_]{3,16}$/D', $input['mc_name']) !== 1) {
            $errors['mc_name'] = $t('error.mc_name');
        }
        if ($input['version'] !== '' && preg_match('/^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z.]{1,20})?$/D', $input['version']) !== 1) {
            $errors['version'] = $t('error.version');
        }
        $length = mb_strlen($input['message']);
        if ($length === 0) {
            $errors['message'] = $t('error.required');
        } elseif ($length < self::MESSAGE_MIN) {
            $errors['message'] = $t('error.too_short', ['min' => self::MESSAGE_MIN]);
        } elseif ($length > self::MESSAGE_MAX) {
            $errors['message'] = $t('error.too_long', ['max' => self::MESSAGE_MAX]);
        }

        return $errors;
    }

    /**
     * The message as plain text for "copy message".
     *
     * @param array<string, string> $input
     */
    private function composed(array $input, string $topicLabel): string
    {
        $lines = [$this->view->t('contact.topic') . ': ' . $topicLabel];
        foreach (['name' => 'contact.name', 'email' => 'contact.email', 'mc_name' => 'contact.mc_name', 'version' => 'contact.version'] as $field => $label) {
            if ($input[$field] !== '') {
                $lines[] = $this->view->t($label) . ': ' . $input[$field];
            }
        }

        return implode("\n", $lines) . "\n\n" . $input['message'];
    }

    /** One line of text: no control characters, no surrounding spaces. */
    private static function clean(string $value): string
    {
        return trim((string) preg_replace('/[\x00-\x1F\x7F]/u', '', $value));
    }
}
