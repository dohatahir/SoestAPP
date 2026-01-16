package io.swcode.urbo.cms.s3

import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties(prefix = "aws.s3")
data class S3Properties(
    var endpoint: String = "",
    var accessKey: String = "",
    var secretKey: String = "",
    var bucketName: String = "",
    var cors: Cors = Cors()
) {
    data class Cors(
        var urls: String = ""
    )
}