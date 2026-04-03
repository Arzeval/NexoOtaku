package nexootaku.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import sendinblue.ApiClient;
import sendinblue.Configuration;
import sendinblue.auth.ApiKeyAuth;
import sibApi.TransactionalEmailsApi;
import sibModel.SendSmtpEmail;
import sibModel.SendSmtpEmailSender;
import sibModel.SendSmtpEmailTo;

import java.util.Collections;

/**
 * Service responsible for managing outbound email communications.
 * <p>
 * This service integrates with the Brevo (Sendinblue) API to send transactional
 * emails,
 * specifically focusing on security workflows like user account verification.
 * </p>
 */
@Service
public class EmailService {

    /** API Key for Brevo authentication, injected from application properties. */
    @Value("${nexootaku.brevo.key}")
    private String brevoApiKey;

    /**
     * Sends a verification email containing a unique security code to a user.
     * <p>
     * The method configures the Brevo API client, sets up the SMTP sender (which
     * must be
     * a verified domain/address in the Brevo dashboard), and constructs the HTML
     * payload for the verification message.
     * </p>
     *
     * @param destino The recipient's email address.
     * @param codigo  The alphanumeric or numeric verification code to be sent.
     * @throws Exception if the API connection fails or the email cannot be queued.
     */
    public void sendVerificationEmail(String destination, String code) throws Exception {
        // Initialize the Brevo API client with the provided API Key
        ApiClient defaultClient = Configuration.getDefaultApiClient();
        ApiKeyAuth apiKeyAuth = (ApiKeyAuth) defaultClient.getAuthentication("api-key");
        apiKeyAuth.setApiKey(brevoApiKey);

        TransactionalEmailsApi apiInstance = new TransactionalEmailsApi();

        // Construct the transactional email object
        SendSmtpEmail sendSmtpEmail = new SendSmtpEmail();

        // Define the sender details (Must match Brevo's verified senders list)
        sendSmtpEmail.setSender(new SendSmtpEmailSender().email("nexootakus@gmail.com").name("NexoOtaku"));

        // Define recipient list (containing a single target)
        sendSmtpEmail.setTo(Collections.singletonList(new SendSmtpEmailTo().email(destination)));

        sendSmtpEmail.setSubject("Verifica tu cuenta de NexoOtaku");

        // Build the HTML body with the embedded security code
        sendSmtpEmail.setHtmlContent("<html><body>" +
                "<h1>¡Bienvenido a la comunidad!</h1>" +
                "<p>Tu código de verificación es: <strong>" + code + "</strong></p>" +
                "</body></html>");

        // Execute the asynchronous delivery request
        apiInstance.sendTransacEmail(sendSmtpEmail);
    }
}