<?php

namespace App\Mail;

use App\Models\AlertRule;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SensorAlert extends Mailable
{
    use Queueable, SerializesModels;

    public $rule;
    public $currentValue;

    /**
     * Create a new message instance.
     */
    public function __construct(AlertRule $rule, $currentValue)
    {
        $this->rule = $rule;
        $this->currentValue = $currentValue;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Sensor Alert: ' . $this->rule->sensor->name,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            // We'll create this view next
            view: 'emails.sensor_alert', 
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
